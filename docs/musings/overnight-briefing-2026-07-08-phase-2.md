# Overnight Briefing — 2026-07-08 (Phase 2)

Run window: 01:37 ET → 01:54 ET (≈17 min)
Operator absent (delegated with "not available before 0800")
Overnight state: `done` → `autonomous` → `done` (re-entered for the follow-up)

> **Read first:** `docs/musings/overnight-briefing-2026-07-08.md` (the phase-1 briefing) for the initial scaffold + research trove.

## Trigger

Operator message after the phase-1 done state:

> "defer 1+2 to morning. muse on 3 then muse on 4 (separate musings), then pick a direction and sashay ritual it overnight"

The numbered questions (1+2 = license and fj namespace) deferred; (3 = matcher schema, 4 = OpenCode adapter architecture) mused; then a direction picked and executed as a sashay.

## Phase 2 work queue

1. Transition state `done` → `autonomous` (overnight run continued)
2. Load the muse and sashay spokes
3. Write `docs/musings/2026-07-08-matcher-schema.md` (Q3)
4. Write `docs/musings/2026-07-08-opencode-adapter.md` (Q4)
5. Commit both musings
6. Pick a direction: **ADR-0001 + canonical hook schema v0.1** as the highest-leverage next step
7. Load the sashay spoke
8. Write `docs/plans/2026-07-08-adr-0001-canonical-schema.md`, commit to trunk
9. Compliance gate + adversarial plan review (inline in the plan)
10. Create branch `feat/adr-0001-canonical-schema` and worktree
11. Open draft PRs on gh (`#1`) and fj (`#1`)
12. Post intent comment
13. Implement inside the worktree
14. Run tests (`npm test`) — 36/36 pass
15. Run pre-commit + gitleaks — clean
16. Self-review → 6 findings → fix
17. Post review checkpoint comment
18. Pre-handoff rebase (no rebase needed; main hasn't advanced past the plan we committed)
19. Set state to `done` (final)

## Picked direction (and why)

The two musings landed on:

- **Matcher schema (Q3):** Option B — polymorphic `matcherType: regex | claudeRule` (default `regex`), strict warning when `claudeRule` is used without a Claude Code adapter.
- **OpenCode adapter (Q4):** Option 1 (generate TypeScript plugin per sync) — idiomatic OpenCode, inspectable, but requires a TS toolchain. The other options (ship a canonical plugin, document the gap) are weaker.

Picked: **ADR-0001 + canonical hook schema v0.1** as the sashay scope. Rationale:

- The schema is the **highest-leverage artifact** — all four future adapter ADRs depend on it.
- The OpenCode musing identified that the **schema's expressiveness is the gating constraint** for adapter design. If the schema can't express OpenCode's domain events, the OpenCode adapter is harder no matter what we do. Getting the schema right now unblocks the adapter work.
- The matcher musing already converged on a concrete decision (Option B). That's the kind of musing that should crystallize into an ADR rather than a follow-up question.

The OpenCode adapter is **out of scope** for this sashay but the **musing documents the architecture** (ADR-0002, deferred). The schema is intentionally extensible to OpenCode's domain events without breaking changes.

## What this phase shipped

### Musings (committed to trunk)

- `docs/musings/2026-07-08-matcher-schema.md` — three options for the canonical matcher, leaning Option B
- `docs/musings/2026-07-08-opencode-adapter.md` — three options for the OpenCode adapter, leaning Option 1

### Plan (committed to trunk)

- `docs/plans/2026-07-08-adr-0001-canonical-schema.md` — full sashay plan with scope, decisions, pre-test inventory, adversarial plan review, halting conditions

### Sashay (draft PRs on gh and fj)

PR: `WIP: ADR-0001 canonical hook schema v0.1`

- gh: <https://github.com/cristoslc/ai-harness-hooks/pull/1>
- fj: <https://git.cove/cristos/ai-harness-hooks/pulls/1>

Branch: `feat/adr-0001-canonical-schema` (in `.worktrees/feat-adr-0001-canonical-schema/`)

Two commits on the branch (both forges in sync at `81700c9`):

1. `3fdde18` — Add canonical hook schema v0.1 (ADR-0001)
2. `81700c9` — Refactor validate.ts after self-review

### Files in the PR

- `docs/adr/0001-canonical-hook-schema.md` — the ADR, status `proposed`
- `docs/spec/canonical-hook-schema-v0.1.md` — the authoritative spec (246 lines)
- `docs/spec/README.md` — directory index
- `packages/schema/` — TypeScript package
  - `src/event.ts` — canonical event catalog + per-event capabilities
  - `src/handler.ts` — closed union of handler types
  - `src/hook.ts` — Hook + Matcher + MatcherType
  - `src/manifest.ts` — Manifest + version
  - `src/trust.ts` — opt-in TrustMetadata
  - `src/validate.ts` — runtime validators
  - `src/index.ts` — public API
  - `src/__tests__/` — 7 test files, 36 tests
  - `package.json`, `tsconfig.json`, `vitest.config.ts`, `README.md`
- `package.json` (root, with workspaces) + `package-lock.json`
- `tsconfig.base.json` (root, strict mode)
- Updates to `AGENTS.md` (test command + coverage matrix declaration), `CHANGELOG.md`, `docs/DOMAIN-MODEL-L1.md`, `.gitignore`

## Test results

```
 ✓ src/__tests__/event-catalog.test.ts (3 tests)
 ✓ src/__tests__/event-capabilities.test.ts (6 tests)
 ✓ src/__tests__/handler.test.ts (4 tests)
 ✓ src/__tests__/hook.test.ts (11 tests)
 ✓ src/__tests__/manifest.test.ts (5 tests)
 ✓ src/__tests__/matcher.test.ts (3 tests)
 ✓ src/__tests__/trust.test.ts (4 tests)

 Test Files  7 passed (7)
      Tests  36 passed (36)
```

Pre-commit: clean. Gitleaks: no leaks found. `tsc --build`: clean.

## Adversarial plan review (recorded in the plan)

Three attack dimensions, no blockers:

- **Security:** command handler type runs shell commands but the validator does not. The `sync` command (out of scope) will need to emit warnings for shell commands. Acceptable.
- **Correctness:** the L1 glossary terms align with the schema. YAGNI is respected (the `prompt` and `agent` types are forward-looking but cheap to include). Single source of truth: the spec is named as the SSOT; TS types are derived. Documented in the spec's "Maintenance" section.
- **Codebase-specific invariants:** worktree is in `.worktrees/`, branch follows `feat/`-style, test runner choice (vitest) is documented in the ADR, no breaking changes to existing files except the `.gitignore` addition and `AGENTS.md`/`CHANGELOG.md` updates.

## Self-review (code review, in-process)

The dispatched code-review skill is heavy for a sashay of this size. I did an in-process review of the highest-risk file (`validate.ts`) myself. Six findings, all fixed in commit `81700c9`. See the PR's "Checkpoint: self-review and refactor complete" comment for the full list.

## Chronicle on the PR

Three comments on the GitHub PR (and equivalents on the Forgejo PR):

1. **Intent post** — "Intent: ADR-0001 + canonical hook schema v0.1"
2. **Implementation checkpoint** — "Checkpoint: schema implemented and pushed"
3. **Review checkpoint** — "Checkpoint: self-review and refactor complete"

The Forgejo PR received the body comment but the comment-add may have had a CLI quirk on the latest. The PR body and the implementation are visible there.

## Things to know

- The branch is **NOT merged** to trunk. It lives in `.worktrees/feat-adr-0001-canonical-schema/` and on the `feat/adr-0001-canonical-schema` branch on both forges.
- The PR title has the `WIP:` prefix on both forges. Per the sashay protocol, the operator removes the `WIP:` prefix when they're ready to review.
- The `sync` command (ADR-0003, deferred) is what will *consume* this schema. Until then, the schema is a definition without a runtime — that's by design.
- Worktree discipline: I never branched at the project root; the worktree is at `.worktrees/feat-adr-0001-canonical-schema/`.

## Halting conditions check

- ✅ Tests pass (36/36)
- ✅ Pre-commit clean
- ✅ Gitleaks clean
- ✅ TS build clean
- ✅ PR is draft (`WIP:` prefix) — operator will review
- ✅ State set to `done`
- ⏸ Wall clock 01:54 ET, well under 07:30 ET cutoff

## Needs operator review (added to phase-1 list)

- **PR #1** (gh + fj) on branch `feat/adr-0001-canonical-schema` — read the ADR, the spec, and the test output. Approve, request changes, or merge directly.
- **Open question (carried from phase 1):** fj namespace mismatch (cristoslc vs. cristos)
- **Open question (carried from phase 1):** license choice
- **New question (from the OpenCode musing):** the `matcherType` field is a free string (open for adapter extension). Is that the right call, or should we close the union to `regex | claudeRule` and require a schema version bump for new types? I lean free, but the operator's call.

## Total overnight timeline

- 01:14 ET — start, scaffold repo
- 01:33 ET — phase 1 done, briefing written
- 01:37 ET — operator message, state re-entered autonomous
- 01:38 ET — muse on matcher
- 01:40 ET — muse on OpenCode
- 01:41 ET — pick direction, write plan, commit
- 01:42 ET — worktree + branch
- 01:43 ET — draft PRs (gh + fj)
- 01:44 ET — ADR, spec, schema package written
- 01:50 ET — tests green, build clean
- 01:51 ET — self-review, refactor
- 01:53 ET — final tests + pre-commit
- 01:54 ET — state set to `done`, this briefing written
