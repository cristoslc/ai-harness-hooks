# spec/

Authoritative specification documents for the `ai-harness-hooks` system. Each spec is a numbered, versioned document. The TS types in `packages/schema/` and the JSON Schema derived from them are the executable form of these specs.

## Conventions

- One spec per topic, named `<topic>-v<major>.<minor>.md` (e.g., `canonical-hook-schema-v0.1.md`)
- Specs are the **single source of truth**. The TS types, JSON Schema, and downstream code MUST match the spec. Drift is a bug.
- Each spec has a "Maintenance" section naming the upstream source(s) and the cadence for refresh.

## Index

- [`canonical-hook-schema-v0.1.md`](./canonical-hook-schema-v0.1.md) — the canonical hook manifest format, event surface, matcher conventions, and handler types.
