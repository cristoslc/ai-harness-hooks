# Musing — OpenCode adapter architecture (Q4)

Half-formed thoughts on how to bridge the OpenCode plugin model to our
canonical hook schema. Captured before an ADR. The research synthesis
at `docs/troves/ai-harness-hooks-research/synthesis.md` documented the
shape mismatch; this musing is about the design space for closing it.

## Restating the problem

OpenCode plugins are TypeScript/JavaScript modules that export a
`Plugin` function. The function returns an object of event handlers.
The events are organized by domain (Command, File, Session, Tool, TUI,
LSP, Server, Message, Permission, Shell, Todo, Installation) — not by
lifecycle phase. There is no `PreToolUse`/`PostToolUse` JSON config.
There is no matcher field; the plugin self-filters.

**The two fundamentally hard things:**

1. **Lifecycle mapping.** Most of the canonical events
   (`PreToolUse`, `PostToolUse`, `SessionStart`, `SessionEnd`, `Stop`)
   *do* have OpenCode analogs (`tool.execute.before`,
   `tool.execute.after`, `session.created`, `session.deleted`,
   `session.idle`). The mapping is lossy: the OpenCode events carry
   different payloads, and several canonical events have no OpenCode
   analog at all (`Elicitation`, `WorktreeCreate`, `TeammateIdle`,
   `UserPromptExpansion`).

2. **Decision control.** Claude Code, Copilot, and Codex all support
   `allow`/`deny`/`ask` return values that route through the harness's
   permission system. OpenCode has none of this — plugins mutate
   `output.args` (for `tool.execute.before`) or `output.output` (for
   `tool.execute.after`) and that's it. To "deny" a tool call, the
   plugin throws. The error propagates as a tool failure, not a
   permission denial.

## Three options I see

### Option 1 — Generate a TypeScript plugin per sync

The sync command reads the user's canonical hooks and emits a single
`ai-harness-hooks-bridge.ts` file. That file is the OpenCode plugin;
it implements the canonical hooks by translating them to OpenCode's
event handlers and deciding what to do for events OpenCode doesn't
support (drop silently, or raise an error at sync time).

```ts
// emitted by sync
import type { Plugin } from "@opencode-ai/plugin"

export const AihhBridge: Plugin = async ({ client, $ }) => {
  return {
    "tool.execute.before": async (input, output) => {
      if (input.tool === "Bash" && /git commit/.test(input.args.command)) {
        // re-implement the user's hook logic in TS
        // ...
      }
    },
    // ...other events
  }
}
```

**Pros:** Idiomatic OpenCode. The plugin runs in-process with the
harness, so the round-trip is fast. Users get a real OpenCode plugin
file they can inspect.

**Cons:**
- Requires a TypeScript toolchain in the sync path.
- The "user's hook logic" was originally expressed as a shell command
  string (`command: "prettier --write $TOOL_INPUT_FILE_PATH"`).
  Translating that to TypeScript means *shelling out* from the
  emitted plugin: `await $`command`...``. That works but it loses
  some of the in-process speed.
- The translation is an interpreter. Edge cases (env vars, signals,
  exit codes) need to be re-implemented in TypeScript. Bugs in the
  translator surface as silent failures.
- OpenCode-only events (LSP, TUI, etc.) can't be reached from the
  canonical schema because the schema doesn't know about them. Power
  users have to write OpenCode-native plugins anyway.

### Option 2 — Ship a "canonical hooks" plugin that dispatches from runtime config

A single canonical plugin that lives in this repo
(`./packages/opencode-adapter/dist/canonical.ts`). At OpenCode
startup, it reads the user's canonical hooks config and subscribes
to all relevant events, calling out to the user's commands via
`$command` (shell exec) just like the other adapters' command
handlers do.

```ts
// packages/opencode-adapter/dist/canonical.ts
import type { Plugin } from "@opencode-ai/plugin"
import { readConfig } from "ai-harness-hooks/core"

export const AihhCanonical: Plugin = async ({ client, $ }) => {
  const config = await readConfig()
  return {
    "tool.execute.before": async (input, output) => {
      for (const hook of config.hooks.filter(h => h.event === "PreToolUse")) {
        if (matches(hook, input)) {
          await $`${hook.command} ...`
        }
      }
    },
    // ...
  }
}
```

**Pros:**
- No code generation step. Same canonical config drives all
  harnesses.
- The "translate a command-string hook to a TypeScript handler"
  problem becomes "shell out from a TypeScript handler" — much
  simpler than full code generation.
- Easy to test (the dispatcher is a normal function).

**Cons:**
- A user has to install our npm package and reference the plugin in
  their OpenCode config. That's an extra dependency they wouldn't
  need for the other harnesses.
- The plugin must be kept in sync with the canonical schema
  (when we add events, we update the plugin). A versioned release
  pipeline becomes a real concern.
- Decision control is still lossy. The plugin can't return
  `permissionDecision: deny`; the closest it can do is throw, which
  OpenCode turns into a tool error. A user who relies on
  permission-style denial for a Claude Code hook will get
  different (worse) behavior on OpenCode.

### Option 3 — Document the gap; recommend OpenCode-native

We tell users: "OpenCode has a fundamentally different hook model.
You can write canonical hooks for the other three harnesses, and
write OpenCode-native plugins for OpenCode. We provide a
generator that translates a subset (lifecycle events, command
handlers) so you don't double-author."

**Pros:**
- Smallest project scope.
- No TypeScript toolchain required.
- Power users get the full power of OpenCode plugins.

**Cons:**
- Defeats the "uniform surface" goal for OpenCode.
- Users maintain two definitions for what is conceptually the same
  hook.
- The "subset generator" still needs to be built and maintained.

## What I lean toward

**Option 1 (generate TypeScript)** for the user-facing sync, with a
fallback to Option 2 (ship our own canonical plugin) for users who
don't want to manage a generated file. Reasoning:

1. The "uniform surface" goal is most fully realized when the same
   canonical definition works for all four harnesses. Option 1
   achieves that, Option 2 only partially does, Option 3 doesn't at
   all.
2. Generated code is inspectable. A user who wants to understand
   what their OpenCode plugin does can read the generated file. With
   Option 2, they have to trust a black-box dispatcher.
3. The TypeScript toolchain is already a dependency for OpenCode
   users (the plugin API is TypeScript-first). Adding a small
   code-generation step is not a meaningful new requirement.
4. The decision-control loss is real but bounded. We document it:
   "Permission decisions on OpenCode are advisory; the harness
   will execute the tool with the modified args and the user's
   command will be invoked regardless." This is a tradeoff the
   user can accept explicitly per hook.

## What I want to test

- **Translation correctness.** For each canonical event with an
  OpenCode analog, can the generated plugin faithfully reproduce
  the behavior? The easiest test is to pick 5 representative
  hooks (format-on-save, deny-secret-write, notify-on-stop,
  inject-context-on-start, log-on-error) and run them through
  both Claude Code and the generated OpenCode plugin, then diff
  the visible behavior.
- **Event payload differences.** The Claude Code
  `PreToolUse` payload includes `tool_input` (the full tool call
  arguments). The OpenCode `tool.execute.before` payload includes
  `input.args` (also the full args). Field names differ; types
  may differ. The generator has to normalize.
- **Matcher compilation.** A canonical `matcherType: claudeRule`
  matcher needs to be compiled to a JS function for OpenCode
  (or the generator needs to do it). What does that compilation
  look like? Probably a small library.
- **Decision control translation.** What happens when the user
  writes a `PreToolUse` hook that returns `deny`? The Claude Code
  adapter emits a permission denial. The OpenCode adapter should
  throw. Does OpenCode turn a thrown error from a `tool.execute.
  before` handler into "tool was not called" or "tool was called
  and errored"? Need to test.

## Open questions for the operator

- **Is OpenCode support in scope for v0.1, or can it wait?** If
  it's in scope, the generated-plugin path is the right choice
  but it's a meaningful body of work. If it's deferred, I can
  document the gap (Option 3) and move on.
- **If we go with generation: where do we draw the line on
  OpenCode-only events?** The schema doesn't know about LSP,
  TUI, file-watcher, etc. Two options: (a) extend the canonical
  schema with "extension events" that adapters can choose to
  honor; (b) tell users to write OpenCode-native plugins for
  those events. (b) is simpler. (a) is more "uniform" but adds
  schema surface for one harness.
- **Decision control on OpenCode is advisory at best.** Is that
  acceptable for v0.1, or do we need a different model (e.g.,
  wrapping the tool call in a subprocess that we can kill)?

## Next

Promote to ADR once the operator weighs in. Lean: ADR-0002 introduces
the adapter architecture with OpenCode as the generated-plugin
path, decision-control caveat documented per hook.
