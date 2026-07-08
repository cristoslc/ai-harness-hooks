# Domain Model (L1)

L1 prose glossary of domain terms for the `ai-harness-hooks` system. Readable by domain experts and non-technical stakeholders. No formal ERDs or attribute tables at this level — those live at L2.

## Ubiquitous language (preliminary)

- **Hook** — A named, declarative piece of behavior attached to one or more lifecycle events in an AI coding harness. The user defines it once, and the system materializes it to whatever harnesses the user has configured.
- **Event** — A point in the harness lifecycle at which hooks may fire. Examples: `SessionStart`, `PreToolUse`, `PostToolUse`, `UserPromptSubmit`, `Stop`, `SessionEnd`. The set of events is per-harness; the project maps them to a canonical set.
- **Matcher** — A filter expression that determines whether a hook should fire for a given event instance. Example: "PreToolUse, tool name matches Write|Edit".
- **Handler** — The executable or command a hook runs. Typically a shell command, but the spec is designed to support any executable the harness can invoke.
- **Harness** — An AI coding assistant (Claude Code, OpenCode, GitHub Copilot, OpenAI Codex). Each exposes its own hook configuration surface.
- **Adapter** — A translator that turns a canonical hook declaration into a harness-native format (Claude Code JSON settings, OpenCode plugin, Copilot config, Codex TOML).
- **Sync** — The act of materializing all declared hooks into the configured harnesses. Idempotent.
- **Manifest** — The collection of hook declarations for a project, typically in `~/.config/ai-harness-hooks/hooks.d/` or `.ai-harness-hooks/` in the repo.
- **Bundle** — A reusable group of hooks shipped as a single unit (analogous to an npm package). Bundles can be installed, versioned, and pinned.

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
