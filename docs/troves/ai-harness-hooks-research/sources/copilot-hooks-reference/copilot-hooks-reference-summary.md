---
slug: "copilot-hooks-reference"
relates-to: "ai-harness-hooks-research"
relevance: "Official canonical reference for GitHub Copilot hooks — JSON config, single event-naming convention (camelCase/PascalCase aliases), cloud-agent vs CLI split"
selected-because: "Authoritative source for the Copilot side. Important dual-target surface (Copilot CLI + Copilot cloud agent) with different event subsets in each environment."
aspects-covered:
  - "Config files: .github/hooks/*.json (repo) and ~/.copilot/hooks/*.json (user)"
  - "Hook config v1 with version field"
  - "Event names support BOTH camelCase (sessionStart) and PascalCase (SessionStart) — Copilot normalizes"
  - "Hook types: command, http, prompt, agent (Copilot CLI only); cloud agent supports only bash/command entries"
  - "10 events: sessionStart, sessionEnd, userPromptSubmitted, preToolUse, postToolUse, postToolUseFailure, preCompact, permissionRequest, notification, errorOccurred, subagentStart, subagentStop, stop"
  - "CamelCase/PascalCase dual naming is a Copilot-specific convention; not all events support both"
  - "Cloud agent vs CLI have different event subsets and execution environments"
  - "preToolUse command hooks are fail-closed (crash denies tool call); timeouts are fail-open (warning, proceeds)"
  - "Multiple hooks for same event run in order; later overrides earlier for permissionRequest"
gaps:
  - "SubagentStop and Stop are surfaced as 'agentStop' in some docs and 'Stop' in others; naming inconsistency"
  - "Cloud agent support is more limited than CLI"
  - "Hooks are versioned (current: v1) but the versioning story for breaking changes is not in this reference"
---

# GitHub Copilot Hooks — Source Notes

## What this source says

GitHub Copilot's hook system is **the most polished of the four** at the protocol level: a versioned JSON config (v1), three handler types (command, http, prompt), a stable event surface with 10–12 events, and well-defined fail-closed/fail-open semantics for security-critical events.

## Key points relevant to the project

- **Dual-target environment.** Copilot hooks run in two places: the developer's local machine (CLI) and an ephemeral cloud sandbox (cloud agent). The event subset differs — `notification`, `permissionRequest` only fire on CLI. Cloud agent only supports `command` entries (not HTTP or prompt). Any cross-harness abstraction must accept that a hook may behave differently depending on where the Copilot session runs.
- **CamelCase/PascalCase dual naming** is a Copilot convention. The config accepts both `sessionStart` and `SessionStart`. This is a *deliberate* Copilot choice (probably to be friendly to users coming from Claude Code, which uses PascalCase). Other harnesses are PascalCase-only.
- **Fail-closed/fail-open semantics are explicit and well-documented.** For `preToolUse`, command-hook crashes deny the tool call; HTTP timeouts fall through. This is a strong default for a security-focused product. Our canonical schema should expose this distinction.
- **The `.github/hooks/*.json` location is repo-rooted** — meaning hook config can be versioned and reviewed in PRs. That's a different model from the others.
- **Copilot has no `matcher` for `UserPromptSubmitted`, `Stop`, or `PostToolUse`** in some configurations — the doc says "Any configured `matcher` is ignored for this event." That's a useful constraint to encode in the schema.

## Why selected

Authoritative source for GitHub Copilot. Captured verbatim. The versioned config (v1) and well-defined fail-closed semantics are the strongest signal of what "production-grade hooks" should look like.
