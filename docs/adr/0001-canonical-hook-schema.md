# ADR-0001: Canonical hook schema v0.1

- **Status:** proposed
- **Date:** 2026-07-08
- **Context:** R&D project, first major design decision. The `ai-harness-hooks` project needs a single, uniform surface for declaring hooks that work across Claude Code, OpenCode, GitHub Copilot, and OpenAI Codex. The research at `docs/troves/ai-harness-hooks-research/synthesis.md` documented the four harnesses' hook surfaces and the gaps between them.
- **Options considered:** see the musings at `docs/musings/2026-07-08-matcher-schema.md` and `docs/musings/2026-07-08-opencode-adapter.md` for the full deliberation. Summary below.
- **Decision:** see "Decision" below.
- **Consequences:** see "Consequences" below.

## Context

The four harnesses have different event surfaces, different matcher conventions, different decision-control models, and different config formats. To target all four from a single canonical declaration, we need a schema that:

1. Covers the **intersection** of lifecycle events across Claude Code, Copilot, and Codex (OpenCode is a separate, larger design — see ADR-0002).
2. Expresses **matcher** semantics that work in three harnesses (regex) and degrade gracefully in the fourth (Claude Code's permission-rule syntax).
3. Encodes **decision control** as a per-event property, not a global one — different events in the same harness have different decision-control capabilities.
4. Models **handler types** (command, http, prompt, agent) as a closed union of well-known JSON shapes.
5. Is **trust-aware** without making trust a first-class constraint (Codex has a trust flow; the others don't).

## Options considered

### Matcher (Q3 from overnight Q&A)

- **A. Intersection-only regex** — every matcher is a regex. Trivial to implement, but loses the expressiveness of Claude Code's permission-rule syntax.
- **B. Polymorphic `matcherType`** — matchers declare their type. `regex` is the default and the most portable; `claudeRule` is honored only by the Claude Code adapter. Strict warning when used without a Claude Code adapter. **Chosen.**
- **C. Separate `args` field** — split tool-name matching from argument matching. More expressive but adds schema surface for one niche.

### OpenCode adapter (Q4 from overnight Q&A, deferred to ADR-0002)

- **1. Generate TypeScript plugin per sync** — idiomatic OpenCode, inspectable, but requires a TS toolchain. **Leaning toward this; not in scope for this ADR.**
- **2. Ship a "canonical hooks" plugin** — simpler, but adds a runtime dependency and a black-box dispatcher.
- **3. Document the gap** — defeats the "uniform surface" goal for OpenCode.

## Decision

We adopt **Option B for the matcher** and ship a TypeScript-first schema package `packages/schema` containing:

1. **TypeScript types** for `Manifest`, `Hook`, `Event`, `Matcher`, `Handler`, `TrustMetadata`.
2. **JSON Schema** generated from the types, for cross-language validation.
3. **Per-event capabilities** as a `Record<Event, EventCapabilities>` constant; each capability record lists the decision-control fields the event supports.
4. **A polymorphic `MatcherType` with a default of `regex`.** Adapters MAY add their own `matcherType` values; the spec names the known set but does not close the union.
5. **A `TrustMetadata` opt-in field** that the Codex adapter honors; other adapters ignore it.
6. **The schema spec at `docs/spec/canonical-hook-schema-v0.1.md`** is the authoritative prose. The TS types and JSON Schema are derived from the spec.

The schema targets the **intersection** of Claude Code, Copilot, and Codex events. OpenCode support is a separate ADR (ADR-0002) and the schema is designed to be extensible to OpenCode's domain events without breaking changes.

## Consequences

### Easier

- A user can write one canonical manifest and have it work in Claude Code, Copilot, and Codex with no per-harness config.
- The polymorphic `matcherType` lets power users write Claude Code-specific matchers without abandoning the canonical schema.
- Per-event capabilities let the schema document the limits of each event honestly — the schema doesn't claim `UserPromptSubmit` can deny anything (because in all three harnesses, it can't).
- TS-first lets the schema double as a TypeScript library for sync tooling. JSON Schema is a derivative.

### Harder

- Adding OpenCode support will require either a schema extension for OpenCode's domain events (LSP, TUI, file-watcher) or a separate "OpenCode extensions" sub-schema. The chosen path (per the OpenCode musing) is code generation; the schema does not need to be extended, but the generator does need to map canonical events to OpenCode event names.
- The polymorphic `matcherType` requires user awareness. A user who writes `claudeRule` and deploys to a Codex-only environment will get a warning, not a silent drop — but the warning needs to be discoverable in the docs.
- The per-event capability table must be kept in sync with the actual harness docs. Drift is a risk; the schema's "Maintenance" section (in the spec) names the trove as the source of truth and mandates a refresh when the upstream docs change.
- The schema does not yet have a "sync" command that emits harness-native config. That is ADR-0003 (deferred). Without it, the schema is a definition without a runtime.

### Neutral

- The schema is v0.1. Future versions may add events, handler types, or decision-control fields. The version is in the manifest (`version: "0.1"`) so future migration is explicit.

## Migration notes

This is the first schema version. No migration is required. Future versions will document their migration path in the spec's "Changelog" section.

## Open questions

- **Should the `MatcherType` be a closed enum or open string?** Open string, but the spec names the known values and the TS type uses `(string & {})` to allow extension. **Resolved in this ADR.**
- **Should `TrustMetadata` be present in v0.1?** Yes, opt-in. The Codex adapter will honor it. **Resolved.**
- **Should we ship a `Bundle` type now?** No. Bundles are a v0.2 concern (a collection of `Manifest`s plus metadata). Defer to a later ADR.

## References

- [`docs/spec/canonical-hook-schema-v0.1.md`](./../spec/canonical-hook-schema-v0.1.md) — the authoritative spec
- [`docs/musings/2026-07-08-matcher-schema.md`](./../musings/2026-07-08-matcher-schema.md) — matcher deliberation
- [`docs/musings/2026-07-08-opencode-adapter.md`](./../musings/2026-07-08-opencode-adapter.md) — OpenCode adapter deliberation
- [`docs/troves/ai-harness-hooks-research/synthesis.md`](./../troves/ai-harness-hooks-research/synthesis.md) — cross-harness research
- [`docs/plans/2026-07-08-adr-0001-canonical-schema.md`](./../plans/2026-07-08-adr-0001-canonical-schema.md) — the implementation plan
