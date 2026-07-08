# ai-harness-hooks-research

Comparative research trove for hook systems across the four AI coding harnesses in scope:

- **Claude Code** — settings.json, ~30 lifecycle events, richest decision control
- **OpenCode** — TypeScript plugin API, ~30 observer-pattern events, fundamentally different shape
- **GitHub Copilot** — `.github/hooks/*.json` (CLI) and cloud-agent sandbox, ~12 events, versioned v1
- **OpenAI Codex** — `hooks.json` or inline `[hooks]` in `config.toml`, ~10 events, trust flow

## Contents

- `manifest.yaml` — provenance and metadata for each source
- `synthesis.md` — thematic cross-harness comparison (start here)
- `sources/` — one directory per source, each with `{slug}-snapshot.md` (verbatim) and `{slug}-summary.md` (commentary)

## Captured

2026-07-08 — see overnight briefing `docs/musings/overnight-briefing-2026-07-08.md`.

## Refresh cadence

- Claude Code hooks evolve frequently (events added across recent versions). Refresh quarterly or when shipping a new adapter.
- OpenCode plugins are stable but the `experimental.*` namespace moves. Refresh on each OpenCode major release.
- Copilot hooks are versioned (v1 stable as of capture). Refresh when v2 ships.
- Codex hooks are new and may change. Refresh monthly until stable.
