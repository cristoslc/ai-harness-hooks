# docs/

This directory holds the project's documentation tree. Read the hub file for the surface you care about, then drill into spokes.

## Surfaces

The tree splits into two architectural surfaces plus cross-cutting hubs.

### Technical (how we build and deploy)

- `ARCHITECTURE.md` — hub. C4 model, deployment topology, tech stack
- `technical-architecture/` — spokes
  - `c4/` — context, container, component, deployment diagrams
  - `tech-stack.md` — language/runtime/infra decisions

### Domain (what the system means to its domain experts)

- `DOMAIN-MODEL-L1.md` — L1 prose glossary (at the surface, no hub above it)
- `domain-architecture/` — spokes
  - `CONTEXT-MAP.md` — bounded context relationships
  - `DOMAIN-MODEL-L2.md` — L2 ubiquitous language (ERDs, invariants)
  - `DOMAIN-EVENTS.md` — cross-context integration events
  - `events/` — event contract YAML specs

### Cross-cutting

- `DEVELOPER-WORKFLOWS.md` → `developer-workflows/`
- `USER-EXPERIENCE.md` → `user-experience/`
- `AGENTS.md` (project root) → `agents-detail/project-navigation.md`
- `adr/` — numbered decision records
- `plans/` — implementation plans
- `musings/` — pre-artifact thought capture
- `retros/` — post-session reflection docs
- `tech-debt/` — pre-existing LSP/lint issues too complex to fix inline
- `troves/` — research troves (collected sources, normalized)
- `scratch/` — temporary working files (not for committed code)

## How to read this tree

If you're new, start with:

1. `PURPOSE.md` (project root) — outcome in one paragraph
2. `AGENTS.md` (project root) — how agents should work here
3. `README.md` (project root) — user-facing landing
4. `agents-detail/project-navigation.md` — this tree in more detail
5. The hub file for the surface you care about

See `agents-detail/project-navigation.md` for the full layout.
