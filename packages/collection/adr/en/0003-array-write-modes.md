# 0003. Opt-in in-place Array writes on a private copy

[Русская версия](../ru/0003-array-write-modes.md)

- Status: accepted
- Date: 2026-12-02
- Owner: `DenisLopatin <www.denis-lopatin@yandex.ru>`
- Agent: GPT-6 (Codex), Claude (Claude Code)

## Context

ADR 0001 makes wrappers immutable: every Array write (`push`, `sort`, `splice`…) copies the array. A chain of N writes
then makes N copies. A caller who runs many writes in a row should be able to avoid that, without giving up the
promise that `collection()` never changes the array it was given.

## Decision

Writes copy by default. `mutable()` copies the array **once** and returns a wrapper in mutable mode over that copy:
its writes change the copy and return the same wrapper. `immutable()` returns a wrapper over the same array whose
writes copy again. A wrapper built from a new array (`map`, `filter`, `slice`…) keeps the mode of the chain. The
array passed to `collection()` or `ArrayExtensions.of()` is never changed, in either mode; the standalone functions
in `extensions/` never change their input either.

## Consequences

N writes after `mutable()` cost one copy instead of N. A read-only input (`readonly T[]`, a frozen array) needs no
separate type: `mutable()` writes to its own copy. The wrapper returned by `mutable()` and the one `immutable()`
returns share an array, so after `immutable()` the chain continues through the new wrapper.

## Alternatives considered

- Writing straight into the source array (the first version of this record): no copy at all, but the caller's array
  changes behind its back, and a `readonly` input needs a separate read-only wrapper type to stay honest.
- A global switch: it would couple unrelated chains.
