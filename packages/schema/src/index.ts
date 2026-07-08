/**
 * @ai-harness-hooks/schema
 *
 * Canonical hook schema for the ai-harness-hooks project. The TS types here
 * are the executable form of the spec at
 * `docs/spec/canonical-hook-schema-v0.1.md`. Drift between the spec and
 * these types is a bug — fix the spec first, then propagate.
 */

export type { Event, EventCapabilities, EventCapabilitiesMap } from "./event.js"
export type {
  Handler,
  CommandHandler,
  HttpHandler,
  PromptHandler,
  AgentHandler,
  HttpMethod,
} from "./handler.js"
export type { Hook, Matcher, MatcherType } from "./hook.js"
export type { Manifest, ManifestVersion } from "./manifest.js"
export type { TrustMetadata } from "./trust.js"

export { EVENT_CATALOG, EVENT_CAPABILITIES, isEvent } from "./event.js"
export { isCommandHandler, isHttpHandler, isPromptHandler, isAgentHandler } from "./handler.js"
export { isMatcherType, DEFAULT_MATCHER_TYPE } from "./hook.js"
export { MANIFEST_VERSION, isManifestVersion } from "./manifest.js"

export { validateHook, validateManifest, ValidationError } from "./validate.js"
export const SCHEMA_VERSION = "0.1" as const
