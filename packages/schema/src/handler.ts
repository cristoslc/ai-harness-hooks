/**
 * Handler types — the closed union of work a hook can do.
 *
 * Source: docs/spec/canonical-hook-schema-v0.1.md §5.
 */

export type HttpMethod = "GET" | "POST"

export type CommandHandler = {
  readonly kind: "command"
  readonly command: string
  readonly timeoutSec?: number
  readonly env?: Readonly<Record<string, string>>
}

export type HttpHandler = {
  readonly kind: "http"
  readonly url: string
  readonly method?: HttpMethod
  readonly headers?: Readonly<Record<string, string>>
  readonly timeoutSec?: number
}

export type PromptHandler = {
  readonly kind: "prompt"
  readonly prompt: string
  readonly model?: string
}

export type AgentHandler = {
  readonly kind: "agent"
  readonly agent: string
  readonly tools?: readonly string[]
}

export type Handler = CommandHandler | HttpHandler | PromptHandler | AgentHandler

export function isCommandHandler(h: Handler): h is CommandHandler {
  return h.kind === "command"
}

export function isHttpHandler(h: Handler): h is HttpHandler {
  return h.kind === "http"
}

export function isPromptHandler(h: Handler): h is PromptHandler {
  return h.kind === "prompt"
}

export function isAgentHandler(h: Handler): h is AgentHandler {
  return h.kind === "agent"
}
