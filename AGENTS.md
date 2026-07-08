# AGENTS.md

> Project-specific agent guidance. Supplements (and where stated, supersedes) `~/.config/opencode/AGENTS.md`.
>
> See also: `PURPOSE.md` (mission), `docs/agents-detail/project-navigation.md` (how to find your way around this repo).

## Mission

This project builds **universal AI harness hooks** — a single, uniform surface for declaring hooks that work across Claude Code, OpenCode, GitHub Copilot, and OpenAI Codex. See `PURPOSE.md` for the one-paragraph outcome statement.

## Worktree Discipline

The root of this project MUST always be on `main`. All other branches live inside `.worktrees/`. Do not create branches at the project root.

## Test command

```sh
npm test
```

Runs vitest across all workspaces. The first workspace to land is `packages/schema`. Subpackages add tests as they appear; the root command runs them all.

## Test coverage matrix

The master coverage matrix lives at [`docs/spec/canonical-hook-schema-v0.1.md §9`](docs/spec/canonical-hook-schema-v0.1.md#9-coverage-matrix). It enumerates the test files in `packages/schema/src/__tests__/` and the schema types each file covers.

**Pre-test inventory gate:** before running tests in a sashay, verify the coverage matrix in the spec still references paths that exist and covers the new paths from the sashay's diff. If a path is missing or stale, update the spec first.

## Domain vs. Technical Surfaces

This project distinguishes two surfaces in `docs/`:

- **Technical** (`docs/ARCHITECTURE.md` hub) — how we build and deploy.
- **Domain** (`docs/DOMAIN-MODEL-L1.md` hub) — what hook events, matchers, and handlers mean.

When unsure which surface a new doc belongs to: if it explains code or runtime, it's technical. If it explains concepts a domain expert would care about, it's domain.

## Linting

```sh
pre-commit run --all-files
```

This runs gitleaks, yaml/json validation, EOF/newline fixes, and trailing whitespace.

## Commit Conventions

- Use present-tense, imperative subject lines (`Add`, not `Added`).
- First line ≤ 72 chars; wrap body at 72.
- One logical change per commit.
- Reference any related issue or plan in the body.

## Overnight Mode

This project may be operated in **overnight autonomous mode** (per `~/.config/opencode/AGENTS.md` → overnight-autonomy spoke). When in autonomous mode, an agent may scaffold, commit, and push. Morning briefings land in `docs/musings/overnight-briefing-*.md`.

## Forbidden Actions Without Operator Approval

- `git push --force` (or any force-push)
- Deleting branches
- Resetting published history
- Bumping major versions
- Publishing to package registries
