import { describe, it, expect } from "vitest"
import { validateHook, ValidationError } from "../validate.js"

describe("trust metadata validation", () => {
  it("accepts valid trust metadata", () => {
    const hook = {
      id: "x",
      event: "PreToolUse",
      handler: { kind: "command", command: "ls" },
      trust: { verifiedBy: "user@host", verifiedAt: "2026-07-08T00:00:00Z", fingerprint: "sha256:abc" },
    }
    expect(() => validateHook(hook)).not.toThrow()
  })

  it("accepts a hook with no trust metadata", () => {
    const hook = {
      id: "x",
      event: "PreToolUse",
      handler: { kind: "command", command: "ls" },
    }
    expect(() => validateHook(hook)).not.toThrow()
  })

  it("rejects a non-string verifiedBy", () => {
    const hook = {
      id: "x",
      event: "PreToolUse",
      handler: { kind: "command", command: "ls" },
      trust: { verifiedBy: 42 },
    }
    expect(() => validateHook(hook)).toThrow(ValidationError)
  })

  it("rejects a non-object trust", () => {
    const hook = {
      id: "x",
      event: "PreToolUse",
      handler: { kind: "command", command: "ls" },
      trust: "not an object",
    }
    expect(() => validateHook(hook)).toThrow(ValidationError)
  })
})
