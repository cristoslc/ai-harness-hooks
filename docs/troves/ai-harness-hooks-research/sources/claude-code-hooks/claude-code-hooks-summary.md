---
slug: "claude-code-hooks"
relates-to: "ai-harness-hooks-research"
relevance: "Official canonical reference for Claude Code hook system — 30 named events, JSON+exit-code protocol, settings.json hierarchy"
selected-because: "Authoritative source for the Claude Code side of the cross-harness comparison. Defines the richest event surface of the four harnesses."
aspects-covered:
  - "Full event catalog (30+ named events) with decision-control semantics"
  - "Three-level structure: hook event, matcher group, hook handler"
  - "Handler types: command, http, prompt, agent, mcp_tool"
  - "Communication protocols: exit codes 0/2/non-zero, JSON output, JSON via stdin"
  - "Settings hierarchy: user/project/local/managed/plugin"
  - "PreToolUse uses hookSpecificOutput.permissionDecision; other events use top-level decision/reason"
  - "PreToolUse can rewrite arguments via updatedInput; PostToolUse can rewrite tool output"
  - "Matchers use permission-rule syntax (e.g. 'Bash(git *)', 'Edit(*.ts)')"
gaps:
  - "Some events have only run-on-Claude-Code-v2.x conditions (e.g. SubagentStop background_tasks requires v2.1.145+)"
  - "Documentation evolves; events may be added/removed across versions"
---

# Claude Code Hooks — Source Notes

## What this source says

Claude Code's hook system is the **most feature-rich** of the four harnesses. The reference at `code.claude.com/docs/en/hooks` documents ~30 named events, four handler types (command, http, prompt, agent, mcp_tool), a two-channel output protocol (exit code + JSON on stdout), and a five-level settings.json hierarchy.

## Key points relevant to the project

- **The Claude Code event surface is the de facto "upper bound"** for what any cross-harness abstraction may need to express. If we want our canonical schema to handle every Claude Code event, it must include ~30 distinct event names.
- **Decision-control semantics vary by event.** `PreToolUse` uses `hookSpecificOutput.permissionDecision` (allow/deny/ask/defer) and can rewrite the tool's input via `updatedInput`. `PostToolUse` can rewrite the tool result via `updatedToolOutput`. `Stop`/`SubagentStop` accept `decision: block` or inject context. Most other events either inject context or are side-effect-only.
- **The matcher syntax is permission-rule style** (`Bash(git *)`, `Edit(*.ts)`), not a separate DSL. This is unique to Claude Code — the other harnesses use plain string or regex matchers.
- **Five config locations** create a precedence cascade: managed → user → project → local → plugin. This is the model we'd need to mirror if our system supports per-harness layering.
- **Per-event timeout budget** — the overall SessionEnd timeout is auto-raised to the highest per-hook timeout, up to 60s. Pluggable timeouts are a first-class concern.

## Why selected

This is the **primary authoritative source** for Claude Code hooks. Captured verbatim from the official docs at the URL above. The event list and decision-control rules are the most complete public specification of any AI coding harness hook system.
