# Musing — Cross-harness hook landscape (2026-07-08)

Pre-decision thoughts captured during the overnight run. Not a spec. The full
evidence is in `docs/troves/ai-harness-hooks-research/`. The synthesis at
`docs/troves/ai-harness-hooks-research/synthesis.md` is the authoritative
summary; this file is my reaction to it.

## What surprised me

1. **The Codex team is intentionally interoperable with Claude Code.** They
   set `CLAUDE_PLUGIN_ROOT` and `CLAUDE_PLUGIN_DATA` env vars for plugin
   hooks. The Codex event surface is a strict subset of Claude Code's. This
   is a strong signal: a single canonical schema can plausibly cover both
   with low adapter complexity.

2. **OpenCode is a fundamentally different shape.** Not just a different
   config syntax — a different mental model. "Hooks" are event subscriptions
   in a TypeScript plugin, not rows in a JSON config. Our adapter for
   OpenCode will need to either generate plugin code or accept a power-user
   shortcut ("write the plugin directly").

3. **Copilot is the most polished at the protocol level** — versioned
   config, explicit fail-closed semantics, dual-target environment
   (CLI/cloud), camelCase/PascalCase aliasing for friendliness. We should
   borrow these ideas.

4. **Decision control is a per-event property.** Not "the hook can deny
   tools" — "this *event* can deny tools." Our schema needs a per-event
   capabilities table.

5. **The matcher field has three different conventions.** The intersection
   is "regex string, optional, applied to a per-event field." Claude
   Code's permission-rule syntax is the most expressive but the most
   incompatible; it should be a `matcherType: claudeRule` opt-in.

## What I'm uncertain about

- **Performance budgets.** None of the four docs say what a typical hook
  is expected to take. The 60s SessionEnd timeout in Claude Code is the
  only concrete number. We'll need to discover this empirically.
- **Cancellation.** If a hook is running and the user stops the session,
  what happens? Not documented anywhere.
- **Stable vs. experimental events.** Claude Code lists ~30 events; Codex
  has 10. Codex is the conservative choice for the canonical set, but
  many users will want the Claude Code events that don't have a Codex
  equivalent. Our schema needs to support "event X is supported by
  adapter A only" gracefully.
- **Trust flow.** Codex's trust-by-hash flow is novel. Should we bake it
  into the core schema, or treat it as an opt-in adapter feature? Lean
  toward opt-in to keep the core simple.

## What I want to do next

- Write a `docs/adr/0001-canonical-hook-schema.md` once the schema is
  settled. Open question: is the schema a single TOML/JSON file, or a
  directory of files (one per hook)? Lean toward a directory for
  composability and per-hook review.
- Write a `docs/adr/0002-adapter-architecture.md` to decide the OpenCode
  adapter approach. Three options:
  1. **Generate TypeScript plugin code** from a canonical hook. Pro:
     full power, matches the OpenCode native model. Con: requires TS
     toolchain in the build.
  2. **Hand-write a "canonical hooks" plugin** that internally dispatches
     based on the user's hook definitions. Pro: simpler. Con: less
     idiomatic for OpenCode users, no ability to use OpenCode-specific
     event domains.
  3. **Document the OpenCode gap** and recommend users write OpenCode
     hooks natively. Pro: smallest project. Con: defeats the "uniform
     surface" goal.
- Spike on the matcher field. I think the right answer is:
  ```yaml
  matcher: "Bash(git *)"        # default: regex on the canonical field
  matcherType: regex | claudeRule  # default: regex
  ```
  Where `claudeRule` is only honored by the Claude Code adapter.

## Open questions for the operator

- Do we want this project to ship a runtime (a CLI that reads canonical
  hooks and writes them to each harness's location), or just a schema
  spec? The current `PURPOSE.md` reads as "a uniform surface for
  *defining* hooks" — not "a tool to materialize them." But without a
  tool, "defining uniformly" is just a docs exercise.
- License. Currently MIT. The official OpenCode and Codex docs are
  permissively licensed but reference third-party content; the snapshots
  in our trove are excerpts from the official docs. Should we include a
  NOTICE file with attributions?
