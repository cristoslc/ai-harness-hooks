import { describe, it, expect } from "vitest"
import { validateHook, ValidationError } from "../validate.js"

describe("validateHook", () => {
  it("accepts a minimal valid hook", () => {
    const hook = {
      id: "format-on-save",
      event: "PostToolUse",
      handler: { kind: "command", command: "prettier --write" },
    }
    expect(() => validateHook(hook)).not.toThrow()
  })

  it("accepts a hook with all fields", () => {
    const hook = {
      id: "deny-secret-write",
      event: "PreToolUse",
      matcher: { pattern: "Write", type: "regex" },
      handler: {
        kind: "command",
        command: "grep -l SECRET $TOOL_INPUT_FILE_PATH && exit 2",
        timeoutSec: 5,
        env: { STRICT: "1" },
      },
      trust: { verifiedBy: "user@host", verifiedAt: "2026-07-08T00:00:00Z" },
    }
    expect(() => validateHook(hook)).not.toThrow()
  })

  it("rejects an empty id", () => {
    const hook = { id: "", event: "PreToolUse", handler: { kind: "command", command: "ls" } }
    expect(() => validateHook(hook)).toThrow(ValidationError)
  })

  it("rejects an unknown event", () => {
    const hook = { id: "x", event: "OnFileEdit", handler: { kind: "command", command: "ls" } }
    expect(() => validateHook(hook)).toThrow(ValidationError)
  })

  it("rejects a non-object", () => {
    expect(() => validateHook("not a hook")).toThrow(ValidationError)
    expect(() => validateHook(null)).toThrow(ValidationError)
    expect(() => validateHook(42)).toThrow(ValidationError)
  })

  it("rejects an empty command", () => {
    const hook = { id: "x", event: "PreToolUse", handler: { kind: "command", command: "" } }
    expect(() => validateHook(hook)).toThrow(ValidationError)
  })

  it("rejects a malformed matcher", () => {
    const hook = {
      id: "x",
      event: "PreToolUse",
      matcher: { pattern: "" },
      handler: { kind: "command", command: "ls" },
    }
    expect(() => validateHook(hook)).toThrow(ValidationError)
  })

  it("rejects an unknown handler kind", () => {
    const hook = { id: "x", event: "PreToolUse", handler: { kind: "smoke", command: "ls" } }
    expect(() => validateHook(hook)).toThrow(ValidationError)
  })

  it("accepts claudeRule matcher type", () => {
    const hook = {
      id: "x",
      event: "PreToolUse",
      matcher: { pattern: "Bash(git commit.*)", type: "claudeRule" },
      handler: { kind: "command", command: "ls" },
    }
    expect(() => validateHook(hook)).not.toThrow()
  })

  it("accepts custom adapter matcher types", () => {
    const hook = {
      id: "x",
      event: "PreToolUse",
      matcher: { pattern: "Write", type: "opencodeRegex" },
      handler: { kind: "command", command: "ls" },
    }
    expect(() => validateHook(hook)).not.toThrow()
  })

  it("rejects a hook without a handler", () => {
    const hook = { id: "x", event: "PreToolUse" }
    expect(() => validateHook(hook)).toThrow(ValidationError)
  })
})
