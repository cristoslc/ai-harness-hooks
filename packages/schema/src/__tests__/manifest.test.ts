import { describe, it, expect } from "vitest"
import { validateManifest, ValidationError } from "../validate.js"

describe("validateManifest", () => {
  it("accepts an empty manifest", () => {
    expect(() => validateManifest({ version: "0.1", hooks: [] })).not.toThrow()
  })

  it("accepts a manifest with valid hooks", () => {
    const m = {
      version: "0.1",
      hooks: [
        { id: "a", event: "PreToolUse", handler: { kind: "command", command: "ls" } },
        { id: "b", event: "PostToolUse", handler: { kind: "command", command: "cat" } },
      ],
    }
    expect(() => validateManifest(m)).not.toThrow()
  })

  it("rejects an unknown version", () => {
    expect(() => validateManifest({ version: "0.2", hooks: [] })).toThrow(ValidationError)
  })

  it("rejects a non-array hooks", () => {
    expect(() => validateManifest({ version: "0.1", hooks: "not array" })).toThrow(ValidationError)
  })

  it("rejects duplicate hook ids", () => {
    const m = {
      version: "0.1",
      hooks: [
        { id: "a", event: "PreToolUse", handler: { kind: "command", command: "ls" } },
        { id: "a", event: "PostToolUse", handler: { kind: "command", command: "cat" } },
      ],
    }
    expect(() => validateManifest(m)).toThrow(/duplicate hook id/)
  })
})
