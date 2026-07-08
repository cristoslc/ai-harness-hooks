import { describe, it, expect } from "vitest"
import { EVENT_CAPABILITIES, EVENT_CATALOG, type Event } from "../event.js"

describe("per-event capabilities", () => {
  it("has a capability record for every event in the catalog", () => {
    for (const event of EVENT_CATALOG) {
      expect(EVENT_CAPABILITIES[event]).toBeDefined()
    }
  })

  it("PreToolUse supports allow/deny/ask/rewriteInput", () => {
    const c = EVENT_CAPABILITIES.PreToolUse
    expect(c.allow).toBe(true)
    expect(c.deny).toBe(true)
    expect(c.ask).toBe(true)
    expect(c.rewriteInput).toBe(true)
    expect(c.rewriteOutput).toBe(false)
    expect(c.block).toBe(false)
    expect(c.injectContext).toBe(false)
  })

  it("PostToolUse supports rewriteOutput and injectContext but not allow/deny", () => {
    const c = EVENT_CAPABILITIES.PostToolUse
    expect(c.allow).toBe(false)
    expect(c.deny).toBe(false)
    expect(c.rewriteOutput).toBe(true)
    expect(c.injectContext).toBe(true)
  })

  it("Stop and SubagentStop support deny/block/injectContext", () => {
    for (const event of ["Stop", "SubagentStop"] as Event[]) {
      const c = EVENT_CAPABILITIES[event]
      expect(c.deny).toBe(true)
      expect(c.block).toBe(true)
      expect(c.injectContext).toBe(true)
    }
  })

  it("Notification is side-effect-only (no decision control, no context injection)", () => {
    const c = EVENT_CAPABILITIES.Notification
    expect(c.allow).toBe(false)
    expect(c.deny).toBe(false)
    expect(c.ask).toBe(false)
    expect(c.rewriteInput).toBe(false)
    expect(c.rewriteOutput).toBe(false)
    expect(c.block).toBe(false)
    expect(c.injectContext).toBe(false)
  })

  it("SessionEnd has no capabilities (side-effect-only)", () => {
    const c = EVENT_CAPABILITIES.SessionEnd
    expect(c.allow).toBe(false)
    expect(c.deny).toBe(false)
    expect(c.ask).toBe(false)
    expect(c.rewriteInput).toBe(false)
    expect(c.rewriteOutput).toBe(false)
    expect(c.block).toBe(false)
    expect(c.injectContext).toBe(false)
  })
})
