# Changelog

All notable changes to this project are documented here. Format follows [Keep a Changelog](https://keepachangelog.com/en/1.1.0/).

## [Unreleased]

### Added
- Initial repository scaffolding (AGENTS.md, docs/ tree, .gitignore, .gitattributes, pre-commit config)
- Overnight research log: comparative hook docs for Claude Code, OpenCode, GitHub Copilot, OpenAI Codex
  - `docs/musings/overnight-briefing-2026-07-08.md`
  - `docs/troves/ai-harness-hooks-research/`
- ADR-0001: Canonical hook schema v0.1
  - `docs/adr/0001-canonical-hook-schema.md`
  - `docs/spec/canonical-hook-schema-v0.1.md`
- `@ai-harness-hooks/schema` package: TS types, JSON Schema-friendly exports, and vitest unit tests
  - `packages/schema/src/` — types, validators, event catalog, per-event capabilities
  - `packages/schema/src/__tests__/` — 6 test files covering hook, matcher, handler, event catalog, event capabilities, manifest, trust metadata
