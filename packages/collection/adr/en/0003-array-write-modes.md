# 0003. Optional in-place Array writes

[Русская версия](../ru/0003-array-write-modes.md)

- Status: accepted
- Date: 2026-12-02
- Owner: `DenisLopatin <www.denis-lopatin@yandex.ru>`
- Agent: GPT-6 (Codex)

## Context

ADR 0001 establishes immutable wrappers. Repeated Array writes can benefit from reusing a single container when the caller explicitly permits it.

## Decision

`Array` preserves copy-on-write by default. `mutable()` and `immutable()` switch future operations on the current chain. Each switch returns a new wrapper over the current array. Transformations that allocate a fresh array carry the mode forward. Standalone extensions preserve their input. This decision refines ADR 0001 for arrays.

## Consequences

An in-place write is visible through other references to the same array. The TypeScript view of a read-only array permits writes through a fresh result, such as `slice()`. The specification records the operations that produce new arrays in either mode.

## Alternatives considered

A global switch would couple unrelated chains. Eager copying at the switch would change which array subsequent writes affect.
