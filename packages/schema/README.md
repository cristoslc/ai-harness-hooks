# @ai-harness-hooks/schema

Canonical hook schema for the `ai-harness-hooks` project. The TS types here are the executable form of [`docs/spec/canonical-hook-schema-v0.1.md`](../../docs/spec/canonical-hook-schema-v0.1.md).

## Install

This is part of the `ai-harness-hooks` monorepo. From the repo root:

```sh
npm install
```

## Use

```ts
import { validateManifest, type Manifest } from "@ai-harness-hooks/schema"

const manifest: Manifest = {
  version: "0.1",
  hooks: [
    {
      id: "format-on-save",
      event: "PostToolUse",
      matcher: { pattern: "Write|Edit", type: "regex" },
      handler: { kind: "command", command: "prettier --write $TOOL_INPUT_FILE_PATH" },
    },
  ],
}

validateManifest(manifest)  // throws ValidationError on bad shape
```

## Public API

- **Types:** `Manifest`, `Hook`, `Matcher`, `MatcherType`, `Handler`, `Event`, `EventCapabilities`, `TrustMetadata`, `CommandHandler`, `HttpHandler`, `PromptHandler`, `AgentHandler`
- **Constants:** `EVENT_CATALOG`, `EVENT_CAPABILITIES`, `MANIFEST_VERSION`, `SCHEMA_VERSION`, `KNOWN_MATCHER_TYPES`, `DEFAULT_MATCHER_TYPE`
- **Type guards:** `isEvent`, `isCommandHandler`, `isHttpHandler`, `isPromptHandler`, `isAgentHandler`, `isMatcherType`, `isManifestVersion`
- **Validators:** `validateManifest`, `validateHook`, `ValidationError`

## Scripts

```sh
npm test           # run unit tests
npm run test:watch # run tests in watch mode
npm run build      # emit dist/ for downstream consumers
```

## Spec

See [`docs/spec/canonical-hook-schema-v0.1.md`](../../docs/spec/canonical-hook-schema-v0.1.md) for the authoritative spec. Drift between the spec and the TS types is a bug — fix the spec first, then propagate.
