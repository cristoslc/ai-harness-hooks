# Plan — ADR-0001 + Canonical Hook Schema v0.1 (overnight)

## Sashay

- **Epic:** define the canonical hook schema
- **Branch:** `feat/adr-0001-canonical-schema`
- **Worktree:** `.worktrees/feat-adr-0001-canonical-schema`
- **PR target:** GitHub `cristoslc/ai-harness-hooks`, Forgejo `cristos/ai-harness-hooks`

## Origin

Operator request: "defer 1+2 to morning. muse on 3 then muse on 4 (separate musings), then pick a direction and sashay ritual it overnight."

The two musings at:

- `docs/musings/2026-07-08-matcher-schema.md` — leans toward Option B (polymorphic `matcherType: regex | claudeRule`) with strict warning
- `docs/musings/2026-07-08-opencode-adapter.md` — leans toward Option 1 (generate TypeScript plugin per sync)

Picked direction: **ADR-0001 introduces the canonical schema v0.1** (with Option B matcher), and ships a TypeScript types skeleton so future adapter work has something concrete to compile against. The OpenCode adapter architecture is documented in a separate ADR-0002 (TBD) and not implemented in this sashay — getting the schema right is the highest-leverage thing; the adapter is downstream of it.

## Scope

In:

- `docs/adr/0001-canonical-hook-schema.md` — the ADR, status `proposed`
- `docs/spec/canonical-hook-schema-v0.1.md` — the schema spec (new directory `docs/spec/`)
- `package.json` (root) — TypeScript project for the schema/types package
- `tsconfig.json` — strict TS config
- `packages/schema/` — new monorepo package containing the canonical schema
  - `packages/schema/package.json`
  - `packages/schema/tsconfig.json`
  - `packages/schema/src/index.ts` — public exports
  - `packages/schema/src/hook.ts` — `Hook`, `Matcher`, `MatcherType`, `Handler` types
  - `packages/schema/src/event.ts` — `Event` union, per-event capabilities
  - `packages/schema/src/handler.ts` — `CommandHandler`, `HttpHandler`, `PromptHandler`, `AgentHandler`
  - `packages/schema/src/manifest.ts` — `Manifest` (a collection of hooks)
  - `packages/schema/src/schema.ts` — JSON Schema definitions
  - `packages/schema/src/__tests__/hook.test.ts` — unit tests for type guards
  - `packages/schema/src/__tests__/matcher.test.ts` — unit tests for the polymorphic matcher
  - `packages/schema/README.md`
- `docs/spec/README.md` — explains the `docs/spec/` directory
- Updated `CHANGELOG.md`
- Updated `AGENTS.md` test command declaration (now we have a test runner)
- Updated `docs/domain-architecture/DOMAIN-MODEL-L1.md` to refine the L1 glossary with terms introduced by the schema (Matcher, MatcherType, HandlerKind, etc.)

Out of scope (deferred to follow-up sashays):

- The full OpenCode adapter implementation (ADR-0002)
- The Claude Code adapter (will need its own ADR/sashay)
- The Copilot adapter
- The Codex adapter
- The `sync` command that emits harness-native config
- A real installation mechanism (currently just a TypeScript library)
- Bundles / package distribution

## Decisions captured

- **Matcher schema (from musing Q3):** Option B — polymorphic `matcherType: regex | claudeRule`, default `regex`, strict warning when `claudeRule` is used without a Claude Code adapter.
- **Event naming:** PascalCase (`PreToolUse`, not `preToolUse`). The Copilot adapter will emit both spellings.
- **Decision control is per-event:** each event has a capability record. Schema encodes which events support `allow`/`deny`/`ask`/`rewriteInput`/`rewriteOutput`/`block`/`injectContext`.
- **Matchers are optional and per-event field-specific.** The schema doesn't try to encode "what field is matched" — the adapter knows.
- **The schema is a TypeScript library first, JSON Schema for cross-language use second.** JSON Schema is generated from the TS types where possible.

## Plan layout

The schema is a directory of TS files; a `Manifest` is the top-level user-facing object: a collection of `Hook`s.

```ts
type Manifest = {
  version: "0.1"
  hooks: Hook[]
}

type Hook = {
  id: string              // user-defined, must be unique within a manifest
  event: Event
  matcher?: Matcher
  handler: Handler
  trust?: TrustMetadata   // opt-in, honored by the Codex adapter
}

type Matcher = {
  pattern: string          // string the matcher engine interprets
  type: MatcherType        // "regex" (default) or "claudeRule" or other
}

type MatcherType = "regex" | "claudeRule" | (string & {})  // open for adapter-defined types

type Handler =
  | { kind: "command"; command: string; timeoutSec?: number; env?: Record<string,string> }
  | { kind: "http"; url: string; method?: "GET"|"POST"; headers?: Record<string,string>; timeoutSec?: number }
  | { kind: "prompt"; prompt: string; model?: string }
  | { kind: "agent"; agent: string; tools?: string[] }
```

## Pre-test inventory

This sashay creates the first test files. There is no pre-existing `## Test coverage matrix`. Per the protocol, I must **either** add a coverage matrix declaration **or** note in `AGENTS.md` that the test suite is bootstrapping.

Plan: add a `## Test coverage matrix` section to `AGENTS.md` pointing to `docs/spec/canonical-hook-schema-v0.1.md §Coverage matrix` (new section in the spec). The matrix will list each test file → which schema types it covers.

## Test command

Add to `AGENTS.md`:

```markdown
## Test command
cd packages/schema && npm test
```

(Adjust if we use pnpm or bun; leaning toward npm for portability — the existing project has no JS toolchain lock-in.)

## Adversarial plan review (self)

Playing both planner and attacker:

**Attack 1 — Security:** Does this plan introduce a new security surface?
- The `command` handler type runs shell commands. The schema does not validate the command string. This is by design (the user's hook IS the command), but the `sync` command (out of scope for this sashay) will need to warn when emitting shell commands. **Acceptable for v0.1; flagged for ADR-0003 (sync command).**
- The `http` handler type takes a URL. URL validation is a sync-time concern. **Acceptable for v0.1; flagged.**
- `matcherType: claudeRule` is a string union with an open extension (`(string & {})`). This means any string compiles. The runtime is what enforces the type. **Acceptable; we don't want a closed enum because adapters can extend.**

**Attack 2 — Correctness:** Does the plan conflict with existing ADRs, domain model, or coding discipline (YAGNI, single source of truth)?
- The L1 glossary at `docs/DOMAIN-MODEL-L1.md` already defines `Hook`, `Event`, `Matcher`, `Handler`, `Harness`, `Adapter`, `Sync`, `Manifest`, `Bundle`. The schema uses these terms. **No conflict.**
- The YAGNI concern: are we building things we don't need? The `prompt` and `agent` handler types are planned-but-unsupported in Codex; we're including them in the schema for forward compatibility. **Acceptable; they're standardized JSON values and easy to keep lean.**
- Single source of truth: the schema types live in `packages/schema/src/`, the spec lives in `docs/spec/`. Risk of drift. **Mitigation: the spec names the TS files; any change to the schema MUST update the spec, and vice versa. Documented in the spec's "Maintenance" section.**

**Attack 3 — Codebase-specific invariants:** Does the plan violate known constraints, naming conventions, or architectural patterns?
- Worktree discipline: the worktree lives in `.worktrees/feat-adr-0001-canonical-schema`. ✓
- Branch naming: `feat/...` matches existing `feat/`-style branches. (No prior art in this repo but matches global convention.) ✓
- Test runner: vitest is the lightest TypeScript test runner. The plan uses vitest. ✓
- The project is currently language-agnostic (no `package.json` at root). Adding a `package.json` is a change. **Documented in the ADR as a one-way door.**

**Result:** No blockers. Proceeding to step 2.

## Steps (in order)

1. ~~Write plan~~ (this file) — done
2. Commit plan to trunk — pending
3. Compliance gate (step 1.4) — pending
4. Adversarial plan review (step 1.5) — pending (above)
5. Create branch + worktree — pending
6. Open draft PR on gh and fj — pending
7. Implement inside worktree:
   - ADR-0001
   - Schema spec v0.1
   - Root `package.json` + workspaces
   - `packages/schema/` with TS types, JSON Schema, vitest unit tests
   - Updates to `AGENTS.md`, `CHANGELOG.md`, `DOMAIN-MODEL-L1.md`
8. Run vitest inside worktree
9. Run pre-commit
10. Push branch to gh and fj
11. Chronicle to PR (intent post, checkpoint, completion)
12. Run pre-commit and vitest on rebased branch
13. Post final chronicle
14. Hand to operator (do NOT remove `WIP:` prefix; operator is asleep)

## Halting conditions

- A test failure that isn't a flake and isn't a known issue → fix, do not halt; tests must pass before completion
- pre-commit fails → fix and re-run
- Push fails → log, retry once; if still failing, halt and write a partial briefing
- Operator comes back before completion → stop, do not delete worktree, hand off state
- Wall clock past 07:30 ET with work incomplete → commit what we have, write briefing noting the halt, set state to `done`

## What "done" means

- ADR-0001 is committed and merged to trunk
- Schema spec v0.1 is committed and merged to trunk
- `packages/schema/` has a passing `npm test`
- Draft PR exists on gh and fj with `WIP:` prefix
- PR chronicle has intent post, implementation checkpoint, test results, and a "needs operator review" handoff
- Final morning briefing written
- State set to `done`
