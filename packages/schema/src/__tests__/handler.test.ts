import { describe, it, expect } from "vitest"
import {
  isCommandHandler,
  isHttpHandler,
  isPromptHandler,
  isAgentHandler,
  type Handler,
} from "../handler.js"

describe("handler type guards", () => {
  const command: Handler = { kind: "command", command: "ls" }
  const http: Handler = { kind: "http", url: "https://example.com" }
  const prompt: Handler = { kind: "prompt", prompt: "should this run?" }
  const agent: Handler = { kind: "agent", agent: "secret-scanner" }

  it("isCommandHandler", () => {
    expect(isCommandHandler(command)).toBe(true)
    expect(isCommandHandler(http)).toBe(false)
    expect(isCommandHandler(prompt)).toBe(false)
    expect(isCommandHandler(agent)).toBe(false)
  })

  it("isHttpHandler", () => {
    expect(isHttpHandler(command)).toBe(false)
    expect(isHttpHandler(http)).toBe(true)
    expect(isHttpHandler(prompt)).toBe(false)
    expect(isHttpHandler(agent)).toBe(false)
  })

  it("isPromptHandler", () => {
    expect(isPromptHandler(command)).toBe(false)
    expect(isPromptHandler(http)).toBe(false)
    expect(isPromptHandler(prompt)).toBe(true)
    expect(isPromptHandler(agent)).toBe(false)
  })

  it("isAgentHandler", () => {
    expect(isAgentHandler(command)).toBe(false)
    expect(isAgentHandler(http)).toBe(false)
    expect(isAgentHandler(prompt)).toBe(false)
    expect(isAgentHandler(agent)).toBe(true)
  })
})
