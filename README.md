# AI Harness Hooks

Universal, harness-agnostic hook definitions for AI coding assistants.

This project provides a single, uniform surface for defining, implementing, and removing **hooks** — automated handlers that fire on lifecycle events (session start, pre/post-tool-call, pre-commit, etc.) — across the major AI coding harnesses:

- **Claude Code**
- **OpenCode**
- **GitHub Copilot**
- **OpenAI Codex**

Each harness exposes hooks differently: folder conventions, JSON configuration, or full plugin ecosystems. `ai-harness-hooks` defines one canonical hook spec, then translates it to each harness's native format.

## Quick Start

```sh
# Define a hook
cat > ~/.config/ai-harness-hooks/hooks.d/format-on-save.toml <<'EOF'
[hook]
name = "format-on-save"
event = "PostToolUse"
matcher = "Write|Edit"
command = "prettier --write $TOOL_INPUT_FILE_PATH"

[hook.fail]
exit_code = 2
message = "Formatting failed"
EOF

# Materialize to all configured harnesses
ai-harness-hooks sync
```

## Status

**Pre-1.0 — R&D phase.** See `docs/musings/` for the research log and `docs/plans/` for the current roadmap.

## Documentation

- `PURPOSE.md` — one-paragraph mission
- `AGENTS.md` — agent guidance for this project
- `docs/` — hub-and-spoke documentation tree
- `docs/ARCHITECTURE.md` — technical architecture (C4, deployment)
- `docs/DOMAIN-MODEL-L1.md` — domain glossary

## License

TBD
