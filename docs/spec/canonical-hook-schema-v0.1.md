# Canonical Hook Schema v0.1

**Status:** proposed (per [ADR-0001](../adr/0001-canonical-hook-schema.md))
**Version:** 0.1
**Date:** 2026-07-08

This is the authoritative prose spec for the canonical hook schema. The TypeScript types in `packages/schema/src/` and the JSON Schema in `packages/schema/src/schema.json` MUST match this document. Drift is a bug — open an issue and fix the spec first, then propagate.

## 1. Top-level shape

A **Manifest** is a JSON document. The top level:

```json
{
  "version": "0.1",
  "hooks": [
    { "id": "...", "event": "...", "matcher": {...}, "handler": {...} }
  ]
}
```

Fields:

- `version` (string, required) — the schema version. MUST be `"0.1"` for this version of the spec. The `sync` command rejects manifests whose version it does not understand.
- `hooks` (array of `Hook`, required) — the collection of hooks to materialize. Order is not significant.

## 2. Hook

```json
{
  "id": "format-on-save",
  "event": "PostToolUse",
  "matcher": { "pattern": "Write|Edit", "type": "regex" },
  "handler": { "kind": "command", "command": "prettier --write $TOOL_INPUT_FILE_PATH" },
  "trust": { "verifiedBy": "user@host", "verifiedAt": "2026-07-08T00:00:00Z" }
}
```

Fields:

- `id` (string, required) — user-defined, must be unique within the manifest. Used for cross-referencing and error messages. Recommended: kebab-case.
- `event` (string, required) — the lifecycle event. MUST be one of the values in §4 (Event catalog).
- `matcher` (Matcher, optional) — narrows when the hook fires. See §5. If absent, the hook fires on every occurrence of the event.
- `handler` (Handler, required) — the work to do when the hook matches. See §6.
- `trust` (TrustMetadata, optional) — opt-in. The Codex adapter honors this; other adapters ignore it. See §7.

## 3. Matcher

```json
{ "pattern": "Bash(git commit.*)", "type": "claudeRule" }
```

Fields:

- `pattern` (string, required) — interpreted according to `type`.
- `type` (string, required) — the matcher type. Known values are listed below. Adapters MAY add their own; the TS type uses `(string & {})` to allow extension.
  - `"regex"` (default in most adapters) — `pattern` is a JavaScript regex applied to the event's canonical field (tool name for `PreToolUse`/`PostToolUse`, etc.). The pattern is compiled with no flags.
  - `"claudeRule"` — `pattern` is a Claude Code permission-rule string (e.g., `Bash(git commit.*)`, `Edit(*.ts)`, `Write(/path/**)`). Honored by the Claude Code adapter only. Other adapters MUST emit a warning (the sync command refuses to run if `claudeRule` is used and no Claude Code adapter is enabled — see §10 Validation).

If `type` is absent, the default is `regex`.

### Matched field, per event

The `pattern` is matched against a single field of the event payload. The spec does not encode which field; each adapter knows. For the canonical events:

| Event             | Matched field (canonical)                        |
| ----------------- | ----------------------------------------------- |
| PreToolUse        | tool name (e.g., `Bash`, `Edit`, MCP tool name) |
| PostToolUse       | tool name                                        |
| PostToolUseFailure | tool name                                        |
| PermissionRequest | tool name                                        |
| SessionStart      | start source (`startup`, `resume`, `clear`, `compact`) |
| SubagentStart     | subagent type                                    |
| SubagentStop      | subagent type                                    |
| UserPromptSubmit  | not supported — `matcher` is ignored             |
| Stop              | not supported — `matcher` is ignored             |
| Notification      | notification type                                |
| PreCompact        | trigger (`manual`, `auto`)                       |
| PostCompact       | trigger                                          |

## 4. Event catalog

The canonical event catalog is the **intersection** of Claude Code, Copilot, and Codex. OpenCode is a separate concern (see ADR-0002).

| Event                | Claude Code       | Copilot CLI       | Codex             |
| -------------------- | ----------------- | ----------------- | ----------------- |
| `SessionStart`       | ✓                 | ✓ `sessionStart`  | ✓                 |
| `SessionEnd`         | ✓                 | ✓ `sessionEnd`    | —                 |
| `PreToolUse`         | ✓                 | ✓ `preToolUse`    | ✓                 |
| `PostToolUse`        | ✓                 | ✓ `postToolUse`   | ✓                 |
| `PostToolUseFailure` | ✓                 | ✓ `postToolUseFailure` | —             |
| `PermissionRequest`  | ✓                 | ✓ `permissionRequest` (CLI) | ✓        |
| `UserPromptSubmit`   | ✓                 | ✓ `userPromptSubmitted` | ✓             |
| `PreCompact`         | ✓                 | ✓ `preCompact`    | ✓                 |
| `PostCompact`        | ✓                 | —                 | ✓                 |
| `SubagentStart`      | ✓                 | ✓ `subagentStart` | ✓                 |
| `SubagentStop`       | ✓                 | ✓ `subagentStop`  | ✓                 |
| `Stop`               | ✓                 | ✓ `agentStop`     | ✓                 |
| `Notification`       | ✓                 | ✓ `notification` (CLI) | —         |

Aliases (Copilot only): Copilot accepts both PascalCase (`PreToolUse`) and camelCase (`preToolUse`) spellings. The sync command emits both. The canonical schema requires PascalCase.

### Per-event capabilities

| Event                | allow | deny | ask | rewriteInput | rewriteOutput | block | injectContext |
| -------------------- | :---: | :--: | :-: | :----------: | :-----------: | :---: | :-----------: |
| `PreToolUse`         |   ✓   |  ✓   |  ✓  |      ✓       |       —       |   —   |       —       |
| `PostToolUse`        |   —   |  —   |  —  |      —       |       ✓       |   —   |       ✓       |
| `PostToolUseFailure` |   —   |  —   |  —  |      —       |       —       |   —   |       ✓       |
| `PermissionRequest`  |   ✓   |  ✓   |  —  |      ✓       |       —       |   —   |       —       |
| `UserPromptSubmit`   |   —   |  —   |  —  |      —       |       —       |   —   |       ✓       |
| `SessionStart`       |   —   |  —   |  —  |      —       |       —       |   —   |       ✓       |
| `SessionEnd`         |   —   |  —   |  —  |      —       |       —       |   —   |       —       |
| `PreCompact`         |   —   |  —   |  —  |      —       |       —       |   —   |       ✓       |
| `PostCompact`        |   —   |  —   |  —  |      —       |       —       |   —   |       ✓       |
| `SubagentStart`      |   —   |  —   |  —  |      —       |       —       |   —   |       ✓       |
| `SubagentStop`       |   —   |  ✓   |  —  |      —       |       —       |   ✓   |       ✓       |
| `Stop`               |   —   |  ✓   |  —  |      —       |       —       |   ✓   |       ✓       |
| `Notification`       |   —   |  —   |  —  |      —       |       —       |   —   |       —       |

Capability key:

- `allow` — handler can return "allow" (e.g., to short-circuit a permission dialog)
- `deny` — handler can return "deny" / "block" to abort
- `ask` — handler can request a user prompt (downgraded to `deny` on cloud targets)
- `rewriteInput` — handler can rewrite the tool's input before it runs (Claude Code only — `updatedInput`)
- `rewriteOutput` — handler can rewrite the tool's output after it runs (`updatedToolOutput` / `modifiedResult`)
- `block` — handler can block the model turn (`decision: block` on `Stop` / `SubagentStop`)
- `injectContext` — handler can inject additional context into the next prompt

These are the **most permissive** capabilities across the three harnesses for each event. An adapter MAY support a subset; see the per-adapter spec for what each one honors.

## 5. Handler

A `Handler` is a closed union. Each variant is a JSON object with a `kind` discriminator.

### 5.1 `command`

```json
{ "kind": "command", "command": "prettier --write $TOOL_INPUT_FILE_PATH", "timeoutSec": 30, "env": { "NODE_ENV": "production" } }
```

Fields:

- `kind` (string, required) — MUST be `"command"`.
- `command` (string, required) — the shell command to run. The exact shell is adapter-defined (Claude Code uses `bash -c`, Copilot uses the host shell, Codex uses `sh -c` or the configured shell).
- `timeoutSec` (integer, optional) — per-hook timeout. The sync command emits a sensible default (e.g., 30s) when omitted.
- `env` (object, optional) — additional environment variables for the command.

The command is invoked with the event payload as JSON on stdin (in some harnesses) or as env vars prefixed with `TOOL_INPUT_`, `TOOL_OUTPUT_`, etc. (in others). The sync command documents the actual contract per adapter.

### 5.2 `http`

```json
{ "kind": "http", "url": "https://example.com/hooks/pre-tool-use", "method": "POST", "headers": { "Authorization": "Bearer $SECRET" }, "timeoutSec": 10 }
```

Fields:

- `kind` (string, required) — MUST be `"http"`.
- `url` (string, required) — the URL to POST. MUST be `https://` for `PreToolUse` and `PermissionRequest` (per the Copilot reference).
- `method` (string, optional) — `"GET"` or `"POST"`. Default: `"POST"`.
- `headers` (object, optional) — additional headers. The sync command does not validate header values.
- `timeoutSec` (integer, optional) — per-hook timeout.

### 5.3 `prompt`

```json
{ "kind": "prompt", "prompt": "Should this tool call be allowed? Respond with 'allow' or 'deny' and a reason.", "model": "haiku" }
```

Fields:

- `kind` (string, required) — MUST be `"prompt"`.
- `prompt` (string, required) — the prompt template. The adapter interpolates the event payload into the prompt before sending to the model.
- `model` (string, optional) — model hint. Adapter-defined.

### 5.4 `agent`

```json
{ "kind": "agent", "agent": "secret-scanner", "tools": ["Read", "Grep", "Glob"] }
```

Fields:

- `kind` (string, required) — MUST be `"agent"`.
- `agent` (string, required) — the name of the subagent to spawn. Adapter-defined (the Claude Code adapter uses a configured agent name; the Copilot adapter uses a custom agent spec).
- `tools` (array of string, optional) — the tool allowlist for the subagent. If omitted, the subagent inherits the parent session's tools.

## 6. Trust metadata (opt-in)

```json
{ "verifiedBy": "user@host", "verifiedAt": "2026-07-08T00:00:00Z", "fingerprint": "sha256:..." }
```

Fields:

- `verifiedBy` (string, optional) — who verified the hook.
- `verifiedAt` (string, optional) — ISO 8601 timestamp of the verification.
- `fingerprint` (string, optional) — hash of the hook definition, used by the Codex adapter to detect when trust should be re-evaluated.

The Codex adapter honors this metadata; the Claude Code and Copilot adapters ignore it. If a `sync` is run with `codex` as a target adapter, the sync command may require this metadata to be present (configurable per `codex` policy).

## 7. Validation rules

1. `version` MUST be `"0.1"`.
2. Each `Hook.id` MUST be unique within the manifest.
3. Each `Hook.event` MUST be in the canonical event catalog (§4).
4. `Matcher.pattern` MUST be a non-empty string.
5. `Matcher.type`, if present, MUST be a string.
6. `Handler.kind` MUST be one of `"command"`, `"http"`, `"prompt"`, `"agent"`.
7. For `command` handlers, `command` MUST be a non-empty string.
8. For `http` handlers, `url` MUST be `https://` for `PreToolUse` and `PermissionRequest` events.
9. For `agent` handlers, `agent` MUST be a non-empty string.
10. When `matcher.type: claudeRule` is set on any hook, the `sync` command refuses to run unless a `claudeCode` adapter is in the enabled list.

## 8. Maintenance

- **Source of truth:** the research trove at `docs/troves/ai-harness-hooks-research/` is the source for the event catalog and capabilities.
- **Refresh cadence:** the schema must be updated when the trove is refreshed. The trove is refreshed per its README (quarterly for Claude Code, on major OpenCode release, on Copilot v2, monthly for Codex until stable).
- **Drift detection:** the `packages/schema/src/__tests__/event-catalog.test.ts` test file enumerates the event catalog and the per-event capabilities. If the spec is updated but the test is not (or vice versa), `npm test` fails.

## 9. Coverage matrix

The test suite at `packages/schema/src/__tests__/` covers:

| File                                | Covers                                              |
| ----------------------------------- | --------------------------------------------------- |
| `hook.test.ts`                      | `Hook` shape, required fields, id uniqueness         |
| `matcher.test.ts`                   | `Matcher` shape, polymorphic `type`, default `regex` |
| `handler.test.ts`                   | `Handler` union, discriminator enforcement           |
| `event-catalog.test.ts`             | Event catalog and per-event capabilities             |
| `manifest.test.ts`                  | `Manifest` shape, version pinning                    |
| `trust.test.ts`                     | `TrustMetadata` opt-in shape                         |
| `validation.test.ts`                | All §7 validation rules                              |

## 10. Changelog

- **v0.1 (2026-07-08)** — initial schema. 13 canonical events, 4 handler types, polymorphic matcher.

## 11. References

- [ADR-0001: Canonical hook schema v0.1](../adr/0001-canonical-hook-schema.md)
- [Musing — Matcher schema](../musings/2026-07-08-matcher-schema.md)
- [Musing — OpenCode adapter](../musings/2026-07-08-opencode-adapter.md)
- [Trove — AI harness hooks research synthesis](../troves/ai-harness-hooks-research/synthesis.md)
