/**
 * Canonical event catalog.
 *
 * The list of lifecycle events the schema recognizes. This is the
 * **intersection** of Claude Code, GitHub Copilot, and OpenAI Codex.
 * OpenCode's domain events (LSP, TUI, file-watcher, etc.) are a
 * separate concern (see ADR-0002).
 *
 * Source: docs/troves/ai-harness-hooks-research/synthesis.md §1.
 */

export const EVENT_CATALOG = [
  "SessionStart",
  "SessionEnd",
  "PreToolUse",
  "PostToolUse",
  "PostToolUseFailure",
  "PermissionRequest",
  "UserPromptSubmit",
  "PreCompact",
  "PostCompact",
  "SubagentStart",
  "SubagentStop",
  "Stop",
  "Notification",
] as const

export type Event = (typeof EVENT_CATALOG)[number]

export function isEvent(value: unknown): value is Event {
  return typeof value === "string" && (EVENT_CATALOG as readonly string[]).includes(value)
}

/**
 * Per-event capability record. Each capability is the most permissive
 * across the supported harnesses for that event. An adapter MAY support
 * a subset.
 */
export type EventCapabilities = {
  readonly allow: boolean
  readonly deny: boolean
  readonly ask: boolean
  readonly rewriteInput: boolean
  readonly rewriteOutput: boolean
  readonly block: boolean
  readonly injectContext: boolean
}

export type EventCapabilitiesMap = {
  readonly [K in Event]: EventCapabilities
}

/**
 * Capabilities matrix. Source: docs/spec/canonical-hook-schema-v0.1.md §4.
 */
export const EVENT_CAPABILITIES: EventCapabilitiesMap = {
  SessionStart: {
    allow: false,
    deny: false,
    ask: false,
    rewriteInput: false,
    rewriteOutput: false,
    block: false,
    injectContext: true,
  },
  SessionEnd: {
    allow: false,
    deny: false,
    ask: false,
    rewriteInput: false,
    rewriteOutput: false,
    block: false,
    injectContext: false,
  },
  PreToolUse: {
    allow: true,
    deny: true,
    ask: true,
    rewriteInput: true,
    rewriteOutput: false,
    block: false,
    injectContext: false,
  },
  PostToolUse: {
    allow: false,
    deny: false,
    ask: false,
    rewriteInput: false,
    rewriteOutput: true,
    block: false,
    injectContext: true,
  },
  PostToolUseFailure: {
    allow: false,
    deny: false,
    ask: false,
    rewriteInput: false,
    rewriteOutput: false,
    block: false,
    injectContext: true,
  },
  PermissionRequest: {
    allow: true,
    deny: true,
    ask: false,
    rewriteInput: true,
    rewriteOutput: false,
    block: false,
    injectContext: false,
  },
  UserPromptSubmit: {
    allow: false,
    deny: false,
    ask: false,
    rewriteInput: false,
    rewriteOutput: false,
    block: false,
    injectContext: true,
  },
  PreCompact: {
    allow: false,
    deny: false,
    ask: false,
    rewriteInput: false,
    rewriteOutput: false,
    block: false,
    injectContext: true,
  },
  PostCompact: {
    allow: false,
    deny: false,
    ask: false,
    rewriteInput: false,
    rewriteOutput: false,
    block: false,
    injectContext: true,
  },
  SubagentStart: {
    allow: false,
    deny: false,
    ask: false,
    rewriteInput: false,
    rewriteOutput: false,
    block: false,
    injectContext: true,
  },
  SubagentStop: {
    allow: false,
    deny: true,
    ask: false,
    rewriteInput: false,
    rewriteOutput: false,
    block: true,
    injectContext: true,
  },
  Stop: {
    allow: false,
    deny: true,
    ask: false,
    rewriteInput: false,
    rewriteOutput: false,
    block: true,
    injectContext: true,
  },
  Notification: {
    allow: false,
    deny: false,
    ask: false,
    rewriteInput: false,
    rewriteOutput: false,
    block: false,
    injectContext: false,
  },
} as const
