# Project Navigation

How to find your way around this repo.

## Starting points

- `PURPOSE.md` — one-paragraph outcome
- `README.md` — user-facing landing page
- `AGENTS.md` — project-specific agent guidance; this file is a spoke under it

## Hubs and spokes

The `docs/` tree splits into two architectural surfaces plus cross-cutting hubs.

### Technical architecture (how the system is built and deployed)

- `docs/ARCHITECTURE.md` — C4 model references, deployment topology, tech stack
- `docs/technical-architecture/c4/{context,container,component,deployment}.md`
- `docs/technical-architecture/tech-stack.md`

### Domain architecture (what the system means to its domain experts)

- `docs/DOMAIN-MODEL-L1.md` — L1 prose glossary (sits at the surface)
- `docs/domain-architecture/CONTEXT-MAP.md` — bounded context relationships
- `docs/domain-architecture/DOMAIN-EVENTS.md` — cross-context integration events
- `docs/domain-architecture/DOMAIN-MODEL-L2.md` — L2 ubiquitous language
- `docs/domain-architecture/events/` — event contract YAML specs

### Cross-cutting

- `docs/DEVELOPER-WORKFLOWS.md` → `docs/developer-workflows/`
- `docs/USER-EXPERIENCE.md` → `docs/user-experience/`
- `docs/adr/` — numbered decision records
- `docs/plans/` — implementation plans
- `docs/musings/` — pre-artifact thought capture
- `docs/retros/` — post-session reflection docs
- `docs/tech-debt/` — pre-existing LSP/lint issues
- `docs/troves/` — research source collections
- `docs/scratch/` — temporary work (do not commit code here)

Read the hub first, then drill into spokes when you need detail.

## Directory convention

Every `docs/` subdirectory has a `README.md` explaining its contents and purpose. Start there when entering a new directory.

## Code layout

Code (when present) lives at the project root, not under `docs/`. `docs/` is documentation only.
