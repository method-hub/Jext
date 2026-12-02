# 0004. Optional collection modules

[Русская версия](../ru/0004-collection-extensions.md)

- Status: proposed
- Date: 2026-12-02
- Owner: `DenisLopatin <www.denis-lopatin@yandex.ru>`
- Agent: GPT-6 (Codex)

## Context

Collection has six built-in wrappers. Some values benefit from a specialized wrapper that each consumer can import and opt into.

## Decision

`extend([plugin])` returns a separate callable factory. The factory passes its registrations to wrappers through the chain context. An optional result uses its registered wrapper when available and `Value<T>` otherwise. The type-only registry carries installed module names through the wrappers. Native `ArrayBuffer` demonstrates the API as an individual package subpath.

## Consequences

A module is usable directly and as a registration. Existing core conversions carry the same context. Base ESM and CommonJS entry points load the core modules and the optional type check. The buffer wrapper is loaded through its subpath.

## Alternatives considered

Global registration would share plugin installation across unrelated consumers. A string catalogue of all wrapper implementations would load those implementations through the package entry.
