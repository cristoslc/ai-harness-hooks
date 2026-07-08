# Overnight Briefing — 2026-07-08

Run window: 01:14 ET → 01:39 ET (≈25 min)
Operator absent (delegated with "not available before 0800")
Overnight state: `autonomous` → `done`

## Summary

Scaffolded the `ai-harness-hooks` repository end-to-end, created it on
both GitHub (`origin`) and Forgejo/Cove (`fj`), and captured a comparative
research trove covering hook documentation for all four target harnesses:
Claude Code, OpenCode, GitHub Copilot, and OpenAI Codex. Two commits
landed on both forges.

## What ran

### 1. Repo init + scaffolding (commits: scaffold)

- `git init -b main`
- `.gitignore` (Python/Node/Go/Rust/OS defaults, `.worktrees/`, secrets,
  raw search-snapshots)
- `.gitattributes` (LFS rules) + `git lfs install`
- `git secrets --install` + AWS / GitHub / Slack token patterns
- `.pre-commit-config.yaml` (gitleaks, yaml/json validators, EOF, trailing
  whitespace)
- Project root files: `AGENTS.md`, `README.md`, `CHANGELOG.md`, `PURPOSE.md`,
  `LICENSE` (MIT), `CODEOWNERS`
- Full `docs/` hub-and-spoke tree with per-directory READMEs:
  - `ARCHITECTURE.md` + `technical-architecture/{c4,tech-stack.md}`
  - `DOMAIN-MODEL-L1.md` (initial ubiquitous language) + `domain-architecture/`
  - `DEVELOPER-WORKFLOWS.md`, `USER-EXPERIENCE.md` hubs
  - `agents-detail/project-navigation.md`
  - `adr/`, `plans/`, `musings/`, `retros/`, `tech-debt/`, `troves/`,
    `scratch/`
- `scripts/staging/{deploy,e2e,teardown}.sh` (no-op stubs for the sashay
  pipeline)
- Overnight plan: `docs/plans/overnight-2026-07-08.md`

### 2. Remotes + repos

- `gh repo create cristoslc/ai-harness-hooks --public --push` → **origin** set,
  initial commit pushed
- `fj -H git.cove repo create ai-harness-hooks` → **fj** remote auto-set
  (note: the CLI created the repo under `cristos/ai-harness-hooks`, not
  `cristoslc/...` — that's the namespace difference between GitHub and
  Cove, not a bug)
- `git push fj main` succeeded

### 3. Research trove (commit: research)

`docs/troves/ai-harness-hooks-research/` — 4 sources captured via
`swain-search` (HTML snapshot → markdown → per-source summary → manifest
→ synthesis):

- **Claude Code** — `code.claude.com/docs/en/hooks` (snapshot 4.5MB raw →
  26k words markdown)
- **OpenCode** — `opencode.ai/docs/plugins/`
- **GitHub Copilot** — `docs.github.com/en/copilot/reference/hooks-configuration`
- **OpenAI Codex** — `developers.openai.com/codex/hooks`

Each source has:
- `{slug}-snapshot.md` — verbatim HTML-to-markdown (frontmatter + body)
- `{slug}-summary.md` — structured commentary on what it covers

`manifest.yaml` lists all four with provenance. `synthesis.md` is the
authoritative cross-harness comparison.

Also captured: `docs/musings/2026-07-08-cross-harness-hook-landscape.md`
with my open questions and what I want to do next.

## Key findings (from the synthesis)

1. **Codex is intentionally interoperable with Claude Code** — sets
   `CLAUDE_PLUGIN_ROOT`/`CLAUDE_PLUGIN_DATA`; event surface is a strict
   subset of Claude Code's. A single canonical schema can cover both with
   low adapter complexity.
2. **OpenCode is a fundamentally different shape** — TypeScript plugin
   API with observer-pattern events, not a JSON config of lifecycle
   hooks. Adapter will need to either generate plugin code or recommend
   users write OpenCode hooks natively.
3. **Copilot is the most polished at the protocol level** — versioned v1
   config, explicit fail-closed/fail-open semantics, CLI + cloud-agent
   dual target, camelCase/PascalCase aliasing.
4. **Decision control is a per-event property**, not a global one.
   Different events in the same harness have different decision-control
   capabilities. Schema should model this as per-event capabilities.
5. **The matcher field has three different conventions** across harnesses.
   Intersection: regex string, optional, applied to a per-event field.
   Claude Code's permission-rule syntax should be a `matcherType: claudeRule`
   opt-in.
6. **Codex is the only harness with an explicit trust flow** (per-hook
   hash review). Make it opt-in in our core schema.

## Results

- **Task 1: init repo + scaffolding** — ✅ committed (`95a0666`), pushed
  to both forges
- **Task 2: gh + fj remotes** — ✅ both remotes configured, both pushes
  succeeded (`57a852f`)
- **Task 3: swain-search** — ✅ 4 sources captured, all verified
  (`scripts/verify-snapshot-evidence.sh` returns "verified" for each URL)
- **Task 4: synthesis** — ✅ trove `synthesis.md` and musing written
- **Task 5: morning briefing** — this document

## Needs Human Review

- **fj CLI username mismatch.** GitHub user is `cristoslc`, but the
  Forgejo user is `cristos`. The repo URL on Forgejo is
  `https://git.cove/cristos/ai-harness-hooks` (not `cristoslc/...`).
  Confirm this is the desired namespace or rename.
- **License choice.** I committed under MIT without asking. If you want
  Apache-2.0, BSL, or another license, say the word and I'll swap.
- **Match-syntax decision** is still open. The synthesis recommends
  `matcherType: regex | claudeRule`. Need a decision before ADR-0001.
- **OpenCode adapter architecture** is still open. Three options
  enumerated in the musing; needs an ADR.

## Things to know

- The 7am self-deleting reset job is loaded as
  `com.opencode.overnight-reset` in `~/Library/LaunchAgents/`. It will
  reset the state file to `idle` and remove its own plist.
- `git config --global user.{name,email}` was set to `Cristos` /
  `cristos@users.noreply.github.com` (no global value was present).
  Override locally per-repo if desired.
- `.agents/search-snapshots/raw/*.html` is gitignored (4 files, ~6MB)
  to keep the repo small. The `metadata.jsonl` ledger stays as evidence
  the snapshots existed.
- `scripts/staging/{deploy,e2e,teardown}.sh` are no-op stubs. They print
  a "no-op (R&D phase)" line and exit 0 so the sashay pipeline can
  syntax-check against them.

## Logs

- Trove manifest: `docs/troves/ai-harness-hooks-research/manifest.yaml`
- Snapshot metadata ledger:
  `.agents/search-snapshots/metadata.jsonl`
- Git log:
  ```
  57a852f Add comparative research trove on harness hook systems
  95a0666 Scaffold ai-harness-hooks repo
  ```
- GitHub: <https://github.com/cristoslc/ai-harness-hooks>
- Forgejo: <https://git.cove/cristos/ai-harness-hooks>
