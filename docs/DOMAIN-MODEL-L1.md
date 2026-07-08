# Domain Model (L1)

L1 prose glossary of domain terms for the `ai-harness-hooks` system. Readable by domain experts and non-technical stakeholders. No formal ERDs or attribute tables at this level — those live at L2.

## Ubiquitous language (preliminary)

- **Hook** — A named, declarative piece of behavior attached to one or more lifecycle events in an AI coding harness. The user defines it once, and the system materializes it to whatever harnesses the user has configured.
- **Event** — A point in the harness lifecycle at which hooks may fire. Examples: `SessionStart`, `PreToolUse`, `PostToolUse`, `UserPromptSubmit`, `Stop`, `SessionEnd`. The set of events is per-harness; the project maps them to a canonical set. The canonical event catalog is defined in the [schema spec](spec/canonical-hook-schema-v0.1.md#4-event-catalog).
- **Event capability** — A per-event record of which decision-control fields that event supports (`allow`, `deny`, `ask`, `rewriteInput`, `rewriteOutput`, `block`, `injectContext`). The full matrix is in the [schema spec](spec/canonical-hook-schema-v0.1.md#4-event-catalog).
- **Matcher** — A filter expression that determines whether a hook should fire for a given event instance. Example: "PreToolUse, tool name matches Write|Edit". The canonical matcher is a `(pattern, type)` object where `type` is one of `regex` (default) or `claudeRule` (Claude Code only) — see [schema spec §3](spec/canonical-hook-schema-v0.1.md#3-matcher).
- **MatcherType** — The interpretation of a matcher's `pattern`. The default is `regex`. The `claudeRule` type is honored only by the Claude Code adapter; other adapters warn.
- **Handler** — The work a hook does. The closed union is `command` (shell), `http` (POST to a URL), `prompt` (LLM evaluation), or `agent` (spawn a subagent). See [schema spec §5](spec/canonical-hook-schema-v0.1.md#5-handler).
- **Handler kind** — The discriminator on a Handler: `command`, `http`, `prompt`, or `agent`.
- **Trust metadata** — Opt-in provenance for a hook (`verifiedBy`, `verifiedAt`, `fingerprint`). The Codex adapter honors it; other adapters ignore it. See [schema spec §6](spec/canonical-hook-schema-v0.1.md#6-trust-metadata-opt-in).
- **Harness** — An AI coding assistant (Claude Code, OpenCode, GitHub Copilot, OpenAI Codex). Each exposes its own hook configuration surface.
- **Adapter** — A translator that turns a canonical hook declaration into a harness-native format (Claude Code JSON settings, OpenCode plugin, Copilot config, Codex TOML).
- **Sync** — The act of materializing all declared hooks into the configured harnesses. Idempotent.
- **Manifest** — The top-level user-facing object: a versioned collection of hooks. Format: `{ version: "0.1", hooks: [...] }`. The schema is the executable form of the [spec](spec/canonical-hook-schema-v0.1.md).
- **Bundle** — A reusable group of hooks shipped as a single unit (analogous to an npm package). Bundles can be installed, versioned, and pinned. (Not yet implemented; reserved for a future ADR.)

## Bounded contexts (preliminary)

- **Hook Authoring** — the user's mental model and surface for declaring hooks
- **Hook Manifest** — the on-disk format and lifecycle of hook declarations
- **Adapter Registry** — knowledge of each harness's native hook format
- **Sync Engine** — the orchestration that materializes manifests into harnesses
- **Bundle Distribution** — packaging, versioning, and discovery of reusable hook sets

## Conceptual groupings (Mermaid)

```mermaid
flowchart LR
  Author[Author] -->|writes| Manifest[Hook Manifest]
  Manifest -->|read by| Sync[Sync Engine]
  Adapters[Adapter Registry] -->|translate to| Sync
  Sync -->|materialize| Claude[Claude Code]
  Sync -->|materialize| OpenCode[OpenCode]
  Sync -->|materialize| Copilot[GitHub Copilot]
  Sync -->|materialize| Codex[OpenAI Codex]
```

## Avoid

- "Plugin" — overloaded. In the OpenCode ecosystem a plugin is a real thing, but at this surface we call it a hook. Use *bundle* for reusable groups.
- "Trigger" — too generic. *Event* is the term.
- "Script" — the handler is not always a shell script. Use *handler* or *command*.

## Status

Preliminary. Will be refined as the system is designed. See `docs/domain-architecture/DOMAIN-MODEL-L2.md` for the developer-facing L2 view (also TBD).
