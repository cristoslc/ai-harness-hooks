/**
 * Hook and Matcher types.
 *
 * Source: docs/spec/canonical-hook-schema-v0.1.md §2, §3.
 */

import type { Event } from "./event.js"
import type { Handler } from "./handler.js"
import type { TrustMetadata } from "./trust.js"

/**
 * Known matcher types. The TS type uses `(string & {})` to allow adapters
 * to add their own matcher types without a schema version bump.
 */
export const KNOWN_MATCHER_TYPES = ["regex", "claudeRule"] as const
export type KnownMatcherType = (typeof KNOWN_MATCHER_TYPES)[number]

/**
 * `regex` is the default. `claudeRule` is honored only by the Claude
 * Code adapter; the sync command refuses to run with `claudeRule`
 * matchers if no Claude Code adapter is enabled.
 */
export const DEFAULT_MATCHER_TYPE: KnownMatcherType = "regex"

export type MatcherType = KnownMatcherType | (string & {})

export function isMatcherType(value: unknown): value is MatcherType {
  return typeof value === "string" && value.length > 0
}

export type Matcher = {
  readonly pattern: string
  readonly type: MatcherType
}

export type Hook = {
  readonly id: string
  readonly event: Event
  readonly matcher?: Matcher
  readonly handler: Handler
  readonly trust?: TrustMetadata
}
