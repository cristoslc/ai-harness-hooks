---
slug: "opencode-plugins"
relates-to: "ai-harness-hooks-research"
relevance: "Official canonical reference for OpenCode plugin/hook system — TypeScript module with observer-pattern event bus"
selected-because: "Authoritative source for the OpenCode side. Models 'hooks' as plugin event subscriptions rather than a JSON-config-of-lifecycle-events, which is a fundamentally different shape from the other three harnesses."
aspects-covered:
  - "Plugin is a TypeScript/JavaScript module exporting one or more plugin functions"
  - "Each plugin function receives a context object and returns a hooks object"
  - "~30 events grouped by domain: Command, File, Installation, LSP, Message, Permission, Server, Session, Todo, Shell, Tool, TUI"
  - "Per-event hook signature: async (input, output) => ... where output is mutated"
  - "Plugin sources: local files, npm packages, and global config"
  - "All hooks from all sources run in sequence"
  - "Experimental hooks: experimental.chat.system.transform, experimental.session.compacting"
gaps:
  - "No 'allow/deny' decision control — the plugin mutates input/output, the harness does the rest"
  - "No JSON config format; the surface is code, not data"
  - "No direct equivalent of Claude Code's 'matcher' — plugins filter internally or via a separate layer"
---

# OpenCode Plugins — Source Notes

## What this source says

OpenCode's hook system is the **odd one out**: there is no `hooks.json` or settings file with lifecycle event names. Instead, "hooks" are events a TypeScript/JavaScript **plugin** subscribes to by exporting an event-handler function. The plugin receives a context (`{ project, client, $, directory, worktree }`) and returns an object of event handlers.

## Key points relevant to the project

- **The event surface is the broadest of the four harnesses** (~30 events) but **organized by domain** (Command, File, Session, Tool, TUI) rather than by lifecycle phase. Many events are internal implementation surfaces (LSP, installation, message-part-removed) that wouldn't make sense as cross-harness hooks.
- **No decision control.** Plugins can mutate `input`/`output` for in-band events (e.g. `tool.execute.before`), but there is no `allow`/`deny` return. To block, the plugin throws or short-circuits. This is a **fundamentally different blocking model** from Claude Code / Copilot / Codex.
- **Configuration is code, not data.** Users write `.opencode/plugins/notification.js`, not `hooks.json`. This is great for power users, terrible for a "single uniform surface" project — we will need a transpilation step if we want to surface hooks declaratively and still target OpenCode.
- **The experimental hooks (`experimental.chat.system.transform`, `experimental.session.compacting`)** are clearly marked experimental in the source — the API will change. Treat them as unstable.
- **`tool.execute.before` and `tool.execute.after`** are the OpenCode analog of `PreToolUse`/`PostToolUse`, but they run in-process as plugin functions, not as separate OS processes spawning shell commands.

## Why selected

Authoritative source for OpenCode. Captured verbatim. The most important design insight: **OpenCode's hooks are not "lifecycle events with handlers" but "plugin event subscriptions"**. Any canonical schema that wants to target OpenCode must either be expressive enough to encode subscription patterns, or accept that OpenCode support means emitting plugin code rather than JSON config.
