# Overnight Plan — 2026-07-08

This is the plan executed during the overnight autonomous run on 2026-07-08 (01:14 ET → ~08:00 ET). See `docs/musings/overnight-briefing-2026-07-08.md` for the morning report.

## Operator-issued scope

> "run in overnight autonomous mode. init repo, new project scaffolding, commit and push to gh and fj (gh as origin). then swain-search all relevant harness hook documentation. make your own decisions within the scope of this project directory, operator is not available to respond in any way before 0800."

## Work queue (in order)

1. **Scaffold repo**
   - `git init -b main`
   - `.gitignore` (Python/Node/Go/Rust/OS defaults, `.worktrees/`, secrets)
   - `.gitattributes` (LFS rules)
   - `git lfs install`
   - `git secrets --install` + AWS / GitHub / Slack patterns
   - `.pre-commit-config.yaml` (gitleaks, yaml/json validators, EOF, trailing whitespace)
   - `AGENTS.md`, `README.md`, `CHANGELOG.md`
   - `docs/` tree: hubs + spoke stubs + per-directory READMEs
   - `scripts/staging/` placeholder
   - `LICENSE` — TBD (will note in CHANGELOG)

2. **Remotes and remotes-named-for-CLI**
   - GitHub as **origin** (`https://github.com/cristoslc/ai-harness-hooks`)
   - Forgejo (Cove) as **fj** (`https://git.cove/cristoslc/ai-harness-hooks`)
   - Create repos on both forges
   - Initial commit + push to both

3. **Research troves via swain-search**
   - Hook documentation for Claude Code
   - Hook documentation for OpenCode
   - Hook documentation for GitHub Copilot
   - Hook documentation for OpenAI Codex
   - Each gets a normalized markdown file under `docs/troves/ai-harness-hooks-research/`
   - Plus a synthesis in `docs/musings/` capturing the cross-harness event surface

4. **Morning briefing**
   - Write `docs/musings/overnight-briefing-2026-07-08.md`
   - Set overnight state to `done`

## Boundaries

- Do not push to existing repos with conflicting content.
- Do not touch any path outside the project directory (`/Users/cristos/Documents/code/ai-harness-hooks/`).
- Do not publish to package registries.
- Do not run `pre-commit` in the background — the agent may run it after each commit, that's it.
- No force-pushes, no destructive git operations.
- Worktrees are not used for this run — root is on `main` and that's the only branch we need; we are not modifying existing code.

## Failure handling

- If a remote push fails: log the error in the briefing, leave the commit local, continue. Do not retry more than twice.
- If `pre-commit` fails: fix and amend the most recent commit; do not push the broken commit.
- If the swain-search tool is unavailable: do the research with the available web tools and document the substitution in the briefing.

## Halting conditions

- Operator comes back (state file reset, new user message) → stop autonomous work, return to idle.
- Unrecoverable git or auth error → log, halt, briefing notes the halt.
- 30 minutes past 07:00 ET and briefing not yet written → write the briefing first, set state to `done`, then halt.
