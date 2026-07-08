/**
 * Manifest — the top-level user-facing object: a versioned collection
 * of hooks.
 *
 * Source: docs/spec/canonical-hook-schema-v0.1.md §1.
 */

import type { Hook } from "./hook.js"

export const MANIFEST_VERSION = "0.1" as const
export type ManifestVersion = typeof MANIFEST_VERSION

export function isManifestVersion(value: unknown): value is ManifestVersion {
  return value === MANIFEST_VERSION
}

export type Manifest = {
  readonly version: ManifestVersion
  readonly hooks: readonly Hook[]
}
