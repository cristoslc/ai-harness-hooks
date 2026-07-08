/**
 * Validators — fail-loud checks against the spec.
 *
 * Source: docs/spec/canonical-hook-schema-v0.1.md §7.
 *
 * These are runtime checks, not type-level checks. They exist to
 * catch user errors in manifest files (JSON or YAML) that bypass
 * the TS type system.
 */

import { isEvent } from "./event.js"
import { isCommandHandler, isHttpHandler, isPromptHandler, isAgentHandler } from "./handler.js"
import { isMatcherType } from "./hook.js"
import { isManifestVersion, type Manifest } from "./manifest.js"
import type { Hook } from "./hook.js"

export class ValidationError extends Error {
  public readonly path: string
  public readonly code: string
  constructor(path: string, code: string, message: string) {
    super(`${path}: ${code} — ${message}`)
    this.name = "ValidationError"
    this.path = path
    this.code = code
  }
}

function fail(path: string, code: string, message: string): never {
  throw new ValidationError(path, code, message)
}

export function validateHook(hook: unknown, path = "$"): asserts hook is Hook {
  if (typeof hook !== "object" || hook === null) {
    fail(path, "E001", "hook must be an object")
  }
  const h = hook as Record<string, unknown>

  if (typeof h.id !== "string" || h.id.length === 0) {
    fail(`${path}.id`, "E002", "id must be a non-empty string")
  }
  if (typeof h.event !== "string" || !isEvent(h.event)) {
    fail(`${path}.event`, "E003", `event must be one of the canonical events`)
  }
  if ("matcher" in h && h.matcher !== undefined) {
    validateMatcher(h.matcher, `${path}.matcher`)
  }
  validateHandler(h.handler, `${path}.handler`)

  if ("trust" in h && h.trust !== undefined) {
    validateTrust(h.trust, `${path}.trust`)
  }
}

export function validateMatcher(matcher: unknown, path: string): void {
  if (typeof matcher !== "object" || matcher === null) {
    fail(path, "E101", "matcher must be an object")
  }
  const m = matcher as Record<string, unknown>
  if (typeof m.pattern !== "string" || m.pattern.length === 0) {
    fail(`${path}.pattern`, "E102", "pattern must be a non-empty string")
  }
  if (!isMatcherType(m.type)) {
    fail(`${path}.type`, "E103", "type must be a non-empty string")
  }
}

export function validateHandler(handler: unknown, path: string): void {
  if (typeof handler !== "object" || handler === null) {
    fail(path, "E201", "handler must be an object")
  }
  const h = handler as Record<string, unknown>

  if (h.kind === "command") {
    if (!isCommandHandler(h as never)) return
    if (typeof h.command !== "string" || h.command.length === 0) {
      fail(`${path}.command`, "E202", "command must be a non-empty string")
    }
    return
  }
  if (h.kind === "http") {
    if (!isHttpHandler(h as never)) return
    if (typeof h.url !== "string" || h.url.length === 0) {
      fail(`${path}.url`, "E203", "url must be a non-empty string")
    }
    return
  }
  if (h.kind === "prompt") {
    if (!isPromptHandler(h as never)) return
    if (typeof h.prompt !== "string" || h.prompt.length === 0) {
      fail(`${path}.prompt`, "E204", "prompt must be a non-empty string")
    }
    return
  }
  if (h.kind === "agent") {
    if (!isAgentHandler(h as never)) return
    if (typeof h.agent !== "string" || h.agent.length === 0) {
      fail(`${path}.agent`, "E205", "agent must be a non-empty string")
    }
    return
  }
  fail(`${path}.kind`, "E206", `kind must be one of: command, http, prompt, agent (got: ${String(h.kind)})`)
}

export function validateTrust(trust: unknown, path: string): void {
  if (typeof trust !== "object" || trust === null) {
    fail(path, "E301", "trust must be an object")
  }
  const t = trust as Record<string, unknown>
  for (const field of ["verifiedBy", "verifiedAt", "fingerprint"] as const) {
    if (field in t && t[field] !== undefined && typeof t[field] !== "string") {
      fail(`${path}.${field}`, "E302", `${field} must be a string when present`)
    }
  }
}

export function validateManifest(manifest: unknown): asserts manifest is Manifest {
  if (typeof manifest !== "object" || manifest === null) {
    fail("$", "E001", "manifest must be an object")
  }
  const m = manifest as Record<string, unknown>

  if (!isManifestVersion(m.version)) {
    fail("$.version", "E010", `version must be "${"0.1"}"`)
  }
  if (!Array.isArray(m.hooks)) {
    fail("$.hooks", "E011", "hooks must be an array")
  }

  const seen = new Set<string>()
  m.hooks.forEach((hook, i) => {
    validateHook(hook, `$.hooks[${i}]`)
    const id = (hook as { id: string }).id
    if (seen.has(id)) {
      fail(`$.hooks[${i}].id`, "E020", `duplicate hook id: ${id}`)
    }
    seen.add(id)
  })
}
