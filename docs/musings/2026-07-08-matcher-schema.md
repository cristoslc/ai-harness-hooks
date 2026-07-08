# Musing — Matcher schema (Q3)

Half-formed thoughts on the matcher field, captured before an ADR. The
research synthesis at `docs/troves/ai-harness-hooks-research/synthesis.md`
laid out the problem; this is where I sit with it.

## Restating the problem

We need a canonical matcher for the cross-harness hook schema. The four
harnesses use three different conventions:

1. **Claude Code** — permission-rule string: `Bash(git *)`, `Edit(*.ts)`,
   `Write(/path/**)`. Tool name plus a glob over a structured field
   (subcommand for Bash, file path for Edit/Write). Not a regex.
2. **OpenCode** — no matcher field. Plugins self-filter inside the
   handler. Not directly expressible.
3. **Copilot** — regex string matched against `toolName`,
   `notification_type`, `trigger` (`"manual"` or `"auto"`), depending on
   the event. Per-event matcher field; empty or `*` matches all.
4. **Codex** — regex string matched against tool name (PreToolUse/
   PostToolUse), start source (SessionStart: `startup|resume|clear|
   compact`), or subagent type (SubagentStop). Not supported for
   UserPromptSubmit or Stop.

## What I keep coming back to

The intersection is **a regex string, optional, applied to a per-event
field**. That's the lowest common denominator and it works for three of
the four harnesses. The fourth (OpenCode) we handle separately because
it doesn't have the concept.

The question is: **what do we do about Claude Code's permission-rule
syntax?** It's the most expressive — it lets a single matcher encode
"only fire for `git commit` subcommands of `Bash`" without needing a
regex. But it's also the most incompatible — none of the other
harnesses understand it.

## Option A — Intersection only: regex, always

```yaml
matcher: "Bash"                    # matches any Bash tool call
matcher: "Write|Edit"              # matches either tool
matcher: "Bash(git commit.*)"      # regex against tool name + args
```

**Pros:** One field, one type. All four harnesses can compile down to
this. Trivial to implement.
**Cons:** We lose the "fire only for `git commit` subcommands of `Bash`"
ergonomics. Users writing a Claude Code-style matcher
(`Bash(git commit.*)`) would write a longer regex
(`Bash.*git commit`) and lose structure. The Claude Code adapter would
have to reject some matchers it could have honored natively.

## Option B — Polymorphic: `matcherType: regex | claudeRule`

```yaml
matcher: "Bash(git commit.*)"
matcherType: claudeRule    # honored by Claude Code only; other adapters warn
```

**Pros:** Best of both worlds. Power users writing Claude Code hooks get
the full expressiveness. The schema doesn't lie about the field.
**Cons:** More concepts to teach. A user writes a `claudeRule` matcher,
deploys, and is surprised that Copilot silently drops it. We need an
explicit "this matcher is Claude-Code-only" warning or a fail-closed
policy.

## Option C — Intersection + a separate `args` field

```yaml
matcher: "Bash"           # tool name regex
args:
  subcommand: "git commit"  # structured subcommand match (Claude Code only)
```

**Pros:** Cleanest separation of concerns. Tool-name matchers are
universal; argument matchers are per-harness.
**Cons:** The most schema surface. For users who don't need
subcommand-level matching, this is overkill. For Claude Code users, it
changes the matching semantics subtly (a `matcher: Bash` + `args:
subcommand: "git commit"` would not match `Bash git status` — same
behavior as `Bash(git commit.*)`, but expressed differently).

## What I lean toward

**Option B with a strict warning policy.** Here's why:

1. The schema should not pretend Claude Code's permission-rule syntax
   is portable when it isn't. Option A's "use a regex" hides the truth
   that a regex-based matcher will silently miss cases Claude Code would
   have caught.
2. Option C is more expressive but adds a second field users must learn.
   Most hooks don't need argument-level matching; a `matcherType` field
   with a single alternative is simpler than two top-level fields.
3. Strict warning means: if a user writes `matcherType: claudeRule` and
   their config has no Claude Code adapter enabled, the sync command
   errors out (or warns loudly). No silent dropping.

## What I want to test

- **Edge case: matcher with empty `matcherType`.** Should the default
  be `regex`? Probably yes. Schema validator should fill in the default.
- **Edge case: `matcher: "*"` vs `matcher: ""` vs `matcher: null`.**
  All three should mean "match all" in all harnesses. The adapter layer
  should normalize before emitting.
- **Edge case: matcher that compiles as regex but not as a Claude Code
  rule.** The Claude Code adapter should warn. A `matcherType` mismatch
  should be a hard error, not a silent downconversion.
- **Cross-cutting: how does this interact with the `command` handler
  type's `if` field?** Claude Code's `if` field (mentioned in the
  research notes) uses permission-rule syntax. That's the same
  trade-off at the handler level. Either we keep two fields (one for
  event matchers, one for command-handler `if`), or we unify them.
  Leaning toward keeping them separate — they answer different
  questions.

## Open questions for the operator

- Do we want the `matcherType` to be a free string (extensible for
  future harness-specific syntaxes) or a closed enum? I lean toward
  free string with a known set of supported values, and the spec
  names "adapters MAY add new values but should declare them in their
  adapter manifest."
- Should the schema enforce that `matcherType: claudeRule` requires a
  Claude Code adapter to be enabled, or just warn? I lean toward
  warn-with-explicit-name so users can opt out cleanly. (E.g., they're
  developing on a machine without Claude Code but writing the hook
  for a teammate who has it.)
- Do we need a matcher for non-tool events? `SessionStart` in Codex
  matches a "start source" string. `SubagentStop` matches a "subagent
  type". These are different fields, not just different regex. Does
  our schema need to expose this?

## Next

Promote to ADR once the operator weighs in. Lean: ADR-0001 introduces
the canonical schema with Option B (polymorphic `matcherType`).
