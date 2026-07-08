/**
 * Trust metadata — opt-in. The Codex adapter honors this; the
 * Claude Code and Copilot adapters ignore it.
 *
 * Source: docs/spec/canonical-hook-schema-v0.1.md §6.
 */

export type TrustMetadata = {
  readonly verifiedBy?: string
  readonly verifiedAt?: string
  readonly fingerprint?: string
}
