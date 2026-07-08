import { describe, it, expect } from "vitest"
import { EVENT_CATALOG, isEvent, type Event } from "../event.js"

describe("event catalog", () => {
  it("contains the expected canonical events", () => {
    const expected: Event[] = [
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
    ]
    expect([...EVENT_CATALOG].sort()).toEqual([...expected].sort())
  })

  it("isEvent returns true for canonical events", () => {
    expect(isEvent("PreToolUse")).toBe(true)
    expect(isEvent("SessionStart")).toBe(true)
    expect(isEvent("Notification")).toBe(true)
  })

  it("isEvent returns false for non-canonical events", () => {
    expect(isEvent("OnFileEdit")).toBe(false)
    expect(isEvent("preToolUse")).toBe(false)
    expect(isEvent("")).toBe(false)
    expect(isEvent(null)).toBe(false)
    expect(isEvent(undefined)).toBe(false)
    expect(isEvent(42)).toBe(false)
    expect(isEvent({})).toBe(false)
  })
})
