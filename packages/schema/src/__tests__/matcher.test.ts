import { describe, it, expect } from "vitest"
import { isMatcherType, DEFAULT_MATCHER_TYPE, KNOWN_MATCHER_TYPES } from "../hook.js"

describe("matcher", () => {
  it("isMatcherType accepts any non-empty string", () => {
    expect(isMatcherType("regex")).toBe(true)
    expect(isMatcherType("claudeRule")).toBe(true)
    expect(isMatcherType("customAdapterMatcher")).toBe(true)
    expect(isMatcherType("")).toBe(false)
    expect(isMatcherType(null)).toBe(false)
    expect(isMatcherType(undefined)).toBe(false)
    expect(isMatcherType(42)).toBe(false)
  })

  it("DEFAULT_MATCHER_TYPE is 'regex'", () => {
    expect(DEFAULT_MATCHER_TYPE).toBe("regex")
  })

  it("KNOWN_MATCHER_TYPES includes regex and claudeRule", () => {
    expect(KNOWN_MATCHER_TYPES).toContain("regex")
    expect(KNOWN_MATCHER_TYPES).toContain("claudeRule")
  })
})
