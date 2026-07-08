---
slug: "codex-hooks"
relates-to: "ai-harness-hooks-research"
relevance: "Official canonical reference for OpenAI Codex hooks — TOML or JSON config, explicit trust/managed policy, plugin-bundled hooks"
selected-because: "Authoritative source for the Codex side. Newest of the four (experimentally shipped in v0.114, late 2025). Has the strongest trust/policy story, and the closest shape to Claude Code's."
aspects-covered:
  - "Two config formats: hooks.json OR inline [hooks] in config.toml"
  - "Config locations: ~/.codex/hooks.json, ~/.codex/config.toml, <repo>/.codex/hooks.json, <repo>/.codex/config.toml, plugins, requirements.toml (managed)"
  - "10+ events: SessionStart, SubagentStart, PreToolUse, PermissionRequest, PostToolUse, PreCompact, PostCompact, UserPromptSubmit, SubagentStop, Stop"
  - "Hook types: command, prompt (with planned HTTP/agent support)"
  - "Matcher support varies by event: PreToolUse/PostToolUse match tool name, SessionStart matches start source (startup/resume/clear/compact), UserPromptSubmit/Stop do not support matchers"
  - "Trust flow: each non-managed hook must be reviewed and trusted (hashed); managed hooks are trusted by policy"
  - "CLAUDE_PLUGIN_ROOT and CLAUDE_PLUGIN_DATA env vars set for compatibility with Claude Code plugin hooks"
  - "Multiple matching hooks for the same event run concurrently (one hook cannot block another)"
gaps:
  - "Hook types: HTTP and agent handlers are planned but not yet supported (as of writing)"
  - "The 'continue: false' is parsed for compatibility but does NOT stop the subagent"
  - "Trust flow is novel and adds complexity that the other harnesses don't have"
---

# OpenAI Codex Hooks — Source Notes

## What this source says

Codex hooks are the **newest** of the four (experimental in v0.114, late 2025) and the most **policy-aware**: every non-managed hook must be reviewed and trusted by hash before it runs. The config can be JSON or inline TOML, and the event surface is the **smallest of the four** (~10 events), with the closest shape to Claude Code's.

## Key points relevant to the project

- **Codex is the most policy-strict of the four.** The trust/managed flow is a first-class concept: managed hooks (from `requirements.toml`, MDM, cloud) are trusted by policy and can't be disabled; non-managed hooks require explicit user trust recorded against the hook's current hash. This is a significant UX cost but a strong security story. Our cross-harness system may need to expose this as an opt-in.
- **Two config formats per location** (JSON or inline TOML) is unusual and a likely source of confusion. The docs recommend picking one per layer.
- **The Codex event surface is a strict subset of Claude Code's.** No equivalent of `Notification`, `Elicitation`, `WorktreeCreate`, `FileChanged`, `TeammateIdle`, etc. If a user defines a hook for one of these Claude Code events, our adapter for Codex must either (a) silently drop it, (b) raise an error, or (c) map it to the closest equivalent.
- **The matcher rules are well-defined per event**, and several events explicitly do *not* support matchers. Our schema should encode "matcher: optional, ignored for event X" rather than treating it as a free-form field.
- **Multiple matching command hooks run concurrently** — there's no short-circuit. This is unlike Claude Code, where multiple hooks run sequentially and the first deny wins for some events.
- **Codex sets `CLAUDE_PLUGIN_ROOT` and `CLAUDE_PLUGIN_DATA`** for compatibility with existing Claude Code plugin hooks. This signals that **the Codex and Claude Code teams are aligning their plugin ecosystems** — a strong signal for the project: a single canonical schema targeting both may be achievable with low adapter complexity.

## Why selected

Authoritative source for OpenAI Codex. Captured verbatim. The trust flow and the CLAUDE_PLUGIN_* compatibility are the most important takeaways for our project.
