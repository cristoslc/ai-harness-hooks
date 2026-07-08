# Synthesis — Cross-Harness Hook Comparison

> Trove-level thematic distillation across all four sources. For per-source commentary see each `{slug}-summary.md`. For verbatim evidence see each `{slug}-snapshot.md`.

## 1. The event surfaces, side by side

The four harnesses expose overlapping but not identical event sets. The matrix below shows the canonical lifecycle phases as rows and the harnesses as columns. A ✓ means the event exists; a — means it does not.

| Canonical event         | Claude Code          | OpenCode (plugin events)                 | GitHub Copilot CLI | OpenAI Codex |
| ----------------------- | -------------------- | ---------------------------------------- | ------------------ | ------------ |
| SessionStart            | ✓ `SessionStart`     | ✓ `session.created`                      | ✓ `sessionStart`   | ✓ `SessionStart` |
| SessionEnd              | ✓ `SessionEnd`       | ✓ `session.deleted`                      | ✓ `sessionEnd`     | —            |
| PreToolUse              | ✓ `PreToolUse`        | ✓ `tool.execute.before`                  | ✓ `preToolUse`     | ✓ `PreToolUse` |
| PostToolUse             | ✓ `PostToolUse`       | ✓ `tool.execute.after`                   | ✓ `postToolUse`    | ✓ `PostToolUse` |
| PostToolUseFailure      | ✓ `PostToolUseFailure`| —                                        | ✓ `postToolUseFailure` | — (per docs) |
| PermissionRequest       | ✓ `PermissionRequest` | ✓ `permission.asked`                     | ✓ `permissionRequest` (CLI only) | ✓ `PermissionRequest` |
| PermissionDenied        | ✓ `PermissionDenied`  | ✓ `permission.replied`                   | —                  | —            |
| UserPromptSubmit        | ✓ `UserPromptSubmit`  | — (covered by `tui.prompt.append`/message events) | ✓ `userPromptSubmitted` | ✓ `UserPromptSubmit` |
| Stop                    | ✓ `Stop`              | ✓ `session.idle`                         | ✓ `agentStop` / `Stop` | ✓ `Stop` |
| SubagentStart           | ✓ `SubagentStart`     | —                                        | ✓ `subagentStart`  | ✓ `SubagentStart` |
| SubagentStop            | ✓ `SubagentStop`      | —                                        | ✓ `subagentStop`   | ✓ `SubagentStop` |
| Notification            | ✓ `Notification`      | ✓ `tui.toast.show`                       | ✓ `notification` (CLI only) | — |
| PreCompact              | ✓ `PreCompact`        | ✓ `experimental.session.compacting`      | ✓ `preCompact`     | ✓ `PreCompact` |
| PostCompact             | ✓ `PostCompact`       | ✓ `session.compacted`                    | —                  | ✓ `PostCompact` |
| ErrorOccurred           | —                    | ✓ `session.error`                        | ✓ `errorOccurred`  | —            |
| FileChanged             | ✓ `FileChanged`       | ✓ `file.edited`                          | —                  | —            |
| WorktreeCreate          | ✓ `WorktreeCreate`    | —                                        | —                  | —            |
| WorktreeRemove          | ✓ `WorktreeRemove`    | —                                        | —                  | —            |
| Elicitation             | ✓ `Elicitation`       | —                                        | —                  | —            |
| ElicitationResult       | ✓ `ElicitationResult` | —                                        | —                  | —            |
| TeammateIdle            | ✓ `TeammateIdle`      | —                                        | —                  | —            |
| TaskCreated             | ✓ `TaskCreated`       | ✓ `todo.updated`                         | —                  | —            |
| TaskCompleted           | ✓ `TaskCompleted`     | ✓ `todo.updated`                         | —                  | —            |
| CwdChanged              | ✓ `CwdChanged`        | —                                        | —                  | —            |
| ConfigChange            | ✓ `ConfigChange`      | —                                        | —                  | —            |
| InstructionsLoaded      | ✓ `InstructionsLoaded` | —                                      | —                  | —            |
| Setup                   | ✓ `Setup`             | —                                        | —                  | —            |
| PostToolBatch           | ✓ `PostToolBatch`     | —                                        | —                  | —            |
| UserPromptExpansion     | ✓ `UserPromptExpansion`| —                                       | —                  | —            |
| MessageDisplay          | ✓ `MessageDisplay`    | —                                        | —                  | —            |
| StopFailure             | ✓ `StopFailure`       | —                                        | —                  | —            |
| (Chat-message)          | —                    | ✓ `message.updated`, `message.removed`   | —                  | —            |
| (Tool-execute internal) | —                    | ✓ `tool.execute.before`, `tool.execute.after` | —              | —            |
| (TUI command)           | —                    | ✓ `tui.command.execute`                  | —                  | —            |
| (Server)                | —                    | ✓ `server.connected`                     | —                  | —            |
| (LSP)                   | —                    | ✓ `lsp.client.diagnostics`, `lsp.updated`| —                  | —            |
| (Command)               | —                    | ✓ `command.executed`                     | —                  | —            |
| (Shell env)             | —                    | ✓ `shell.env`                            | —                  | —            |

**Total event counts:** Claude Code ~30, OpenCode ~30 (across many domains, several non-lifecycle), Copilot ~12, Codex ~10.

## 2. Configuration shapes — three models, not four

Despite the different harnesses, there are essentially **three configuration shapes**:

1. **JSON event → matcher → handler** (Claude Code, Copilot, Codex)
   - Files like `settings.json`, `.github/hooks/*.json`, `hooks.json`
   - Handlers run as separate OS processes (commands) or HTTP endpoints
   - Allow/deny decision control via exit code + JSON stdout

2. **TOML event → matcher → handler** (Codex alternative format)
   - Inline `[hooks]` tables in `config.toml`
   - Same shape as JSON, just a different syntax

3. **TypeScript plugin function with event subscriptions** (OpenCode)
   - A code module that exports a `Plugin` function
   - Subscribes to events by returning an object of handlers
   - Handlers run in-process; input/output mutated directly; no separate process boundary

The first two are essentially identical and can be unified. The third is fundamentally different.

## 3. Handler types — varying support

| Handler type | Claude Code | OpenCode | Copilot CLI | Copilot Cloud | Codex |
| ------------ | ----------- | -------- | ----------- | ------------- | ----- |
| `command` (shell) | ✓ | n/a (in-process) | ✓ | ✓ (bash only) | ✓ |
| `http` (POST endpoint) | ✓ | n/a | ✓ | — | planned |
| `prompt` (LLM eval) | ✓ | n/a | ✓ (sessionStart only) | — | ✓ |
| `agent` (sub-agent) | ✓ | n/a | ✓ (Copilot CLI) | — | planned |
| `mcp_tool` (MCP tool) | ✓ | n/a | — | — | — |
| **In-process function** | — | ✓ (the only mode) | — | — | — |

**Cross-cutting insight:** Codex is the only harness where HTTP and agent handlers are explicitly planned but not yet supported. Once they ship, the handler-type surface across Claude Code / Copilot / Codex will be near-identical.

## 4. Decision control — the security axis

The four harnesses differ most on **what a hook can decide**:

| Decision control | Claude Code | OpenCode | Copilot | Codex |
| ---------------- | ----------- | -------- | ------- | ----- |
| Allow tool call | ✓ via `permissionDecision: allow` | — (mutate args or throw) | ✓ via `behavior: allow` | ✓ |
| Deny / block tool call | ✓ via `permissionDecision: deny` | — (throw) | ✓ via `behavior: deny` (fail-closed on crash) | ✓ |
| Ask user | ✓ via `permissionDecision: ask` | — | ✓ (CLI only) | — |
| Rewrite tool input | ✓ via `updatedInput` | ✓ via mutating `output.args` | — | partial |
| Rewrite tool output | ✓ via `updatedToolOutput` | ✓ via mutating `output.output` | ✓ via `modifiedResult` | — |
| Block model turn | ✓ via `decision: block` on Stop | — | ✓ via Stop hook | ✓ (continue: false) |
| Inject context | ✓ via `additionalContext` | ✓ via `output.system.push` | ✓ via `additionalContext` | ✓ |
| Fail-closed on hook error | implicit (exit 2) | n/a | explicit for `preToolUse` (CLI) | — |

**Cross-cutting insight:** Claude Code is the only harness with **all** decision controls. The others are subsets. Our canonical schema should treat these as a **vocabulary of capabilities** per event — and an adapter can advertise which subset it supports.

## 5. The matcher field — three different conventions

| Harness | Matcher syntax | Notes |
| ------- | -------------- | ----- |
| Claude Code | permission-rule string: `Bash(git *)`, `Edit(*.ts)`, `Write(/path/**)` | Unique to Claude Code |
| OpenCode | none in event subscription; filtering is in the handler | Plugins self-filter |
| Copilot | regex string on `toolName`, `notification_type`, `trigger`, etc. | Per-event matcher field; empty or `*` matches all |
| Codex | regex string on tool name (PreToolUse/PostToolUse), start source (SessionStart), subagent type (SubagentStop); not supported for UserPromptSubmit or Stop | Per-event |

**Cross-cutting insight:** The matcher semantics are a **non-trivial part of the schema**. A canonical matcher should be the **intersection**: a regex string, optional, that matches against a per-event field. Claude Code's permission-rule syntax is the most expressive but the most incompatible — likely we'll need a `matcherType` field with `regex` (default) and `claudeRule` (Claude Code only) variants.

## 6. The trust / policy axis — Codex's distinctive feature

Codex is the only harness with an explicit **trust flow**:

- Every non-managed hook must be reviewed by the user.
- Trust is recorded against the hook's current hash.
- New or changed hooks re-trigger review.
- Managed hooks (from `requirements.toml`, MDM, cloud) are trusted by policy and cannot be disabled from the user hook browser.
- `--dangerously-bypass-hook-trust` is a one-off escape hatch.

The other harnesses have weaker notions of trust:
- **Claude Code** has a settings.json hierarchy (managed > user > project > local > plugin) that provides layering, but not a per-hook review flow.
- **OpenCode** trusts whatever's installed (npm or local) and runs it.
- **Copilot** has the `.github/hooks/` repo-rooted location which provides PR review, but no per-hook trust hashing.

**Cross-cutting insight:** Our system may need to expose **trust metadata** for hooks targeting Codex, and either emulate or skip the trust flow for the others.

## 7. Compatibility signals — Codex and Claude Code are aligning

Two strong signals suggest the Codex and Claude Code ecosystems are intentionally interoperable:

1. **Codex sets `CLAUDE_PLUGIN_ROOT` and `CLAUDE_PLUGIN_DATA`** for compatibility with existing Claude Code plugin hooks. The plugin hook format is the same.
2. **The Codex event surface is a strict subset of Claude Code's.** `SessionStart`, `SubagentStart`, `PreToolUse`, `PermissionRequest`, `PostToolUse`, `PreCompact`, `PostCompact`, `UserPromptSubmit`, `SubagentStop`, `Stop` are the ten events that appear in both with the same shape.

**Cross-cutting insight:** A canonical schema for **Claude Code + Codex** is achievable with low adapter complexity. Adding Copilot doubles the schema work (camelCase aliasing, dual-target environments, fail-closed semantics). Adding OpenCode requires a different adapter architecture (code generation rather than JSON emission).

## 8. Gaps — what the docs don't tell us

- **Performance / latency budgets.** Claude Code mentions timeouts (60s SessionEnd), Copilot mentions `timeoutSec`. None give numbers for what a typical hook is expected to take.
- **Concurrency model.** Codex explicitly says "multiple matching command hooks for the same event are launched concurrently." Claude Code and Copilot imply sequential. None of them say what happens if a hook hangs and another fires.
- **Cancellation.** If a hook is running and the user stops the session, what happens? Not documented in any of the four.
- **Versioning of the event surface.** All four docs list current events but none say "these are the stable events; the rest may change."
- **Cross-session state.** Claude Code mentions `CLAUDE_ENV_FILE` for env persistence. None of them discuss persistent state between sessions, hook-to-hook communication, or hook discovery.

## 9. Implications for the project

1. **A canonical hook schema is feasible.** The intersection of Claude Code and Codex alone covers ~10 events with consistent semantics. Copilot adds 2 more events and a few extra decision-control fields. OpenCode is the outlier.

2. **The schema must distinguish "lifecycle events" from "domain events."** OpenCode's session/LSP/TUI/command/file events are not lifecycle events — they're internal-state observers. A good canonical schema should focus on lifecycle and treat OpenCode's other events as **adapter-specific extensions**, not first-class canonical events.

3. **Decision control is a per-event property, not a global one.** Different events in the same harness have different decision-control capabilities. The schema should model this as `event_capabilities: { allow, deny, ask, rewriteInput, rewriteOutput, block, injectContext }` per event.

4. **Matchers should be polymorphic.** The canonical matcher is a regex string. Claude Code's permission-rule syntax is an opt-in (`matcherType: claudeRule`).

5. **Handlers are the easy part.** Once the event and decision are defined, emitting a command/HTTP/prompt handler in JSON for Claude Code / Copilot / Codex is mechanical. The OpenCode adapter is the hard one — it requires generating TypeScript code.

6. **Trust should be an opt-in concept.** Don't bake it into the core schema. Expose it as metadata that the Codex adapter honors and the others ignore.

7. **Naming convention is a UX choice, not a protocol requirement.** Claude Code and Codex use PascalCase. Copilot accepts both. We should pick one (probably PascalCase, matching the larger surface) and let the Copilot adapter emit both spellings.

## 10. References

- Claude Code Hooks reference — `sources/claude-code-hooks/claude-code-hooks-snapshot.md`
- OpenCode Plugins reference — `sources/opencode-plugins/opencode-plugins-snapshot.md`
- GitHub Copilot Hooks reference — `sources/copilot-hooks-reference/copilot-hooks-reference-snapshot.md`
- OpenAI Codex Hooks reference — `sources/codex-hooks/codex-hooks-snapshot.md`
- Manifest — `manifest.yaml`
- Per-source summaries — each `sources/<slug>/<slug>-summary.md`
