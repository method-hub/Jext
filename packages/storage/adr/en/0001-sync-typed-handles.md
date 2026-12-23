# 0001. One synchronous module over local, session and memory, with typed handles, no throws and plugins

[Русская версия](../ru/0001-sync-typed-handles.md)

- Status: proposed
- Date: 2026-12-22
- Owner: `DenisLopatin <www.denis-lopatin@yandex.ru>`
- Agent: Claude Opus 5.5 (Claude Code)

## Context

Web Storage is a synchronous map of strings per origin (`localStorage`, `sessionStorage`, one `Storage` interface). It
is harder to use correctly than it looks: reading `window.localStorage` itself throws `SecurityError` in blocked or
sandboxed contexts and on Node.js 26 without `--localstorage-file`; `JSON.parse` throws on a foreign value and
`JSON.stringify` on `BigInt`; `setItem` throws `QuotaExceededError`, whose class changed in 2025; the `storage` event
never reaches the tab that wrote; `clear()` wipes every app on the origin; there is no expiry, no version and no
validation of what is read back.

The libraries that solve it are either framework-agnostic and unmaintained or untyped (store.js 2017, localforage
2021, lscache 2022; store2, storejs return `any`), or tied to a framework (VueUse, jotai, zustand, React hooks). The
smallest agnostic ones are 1.0–1.3 KB min+gzip. The research behind this record is attached to issue
[#159](https://github.com/method-hub/Jext/issues/159).

The maintainer decided (issue #159) that local and session storage are one module, with memory as the fallback, and
that IndexedDB, cookies and the Cache API, which are asynchronous, are a separate package.

## Decision

`@metapraxis/jext-storage` is a synchronous module over one contract that `localStorage`, `sessionStorage` and a
`Map` all satisfy. Its API is a typed handle per key: `local.key('theme', 'light')` gives `get`, `read`, `set`,
`remove` and `subscribe`, typed by the default (or by a key map given to `createStore<Schema>()`).

- **No throws.** `get()` returns the value or the default; `read()` returns `{ data, error, stored }`; `set()` returns
  `{ error }`; every error also goes to `onError`. Errors are named: `QuotaExceededError`, `SecurityError`,
  `EncodeError`, `DecodeError`, `ValidationError`.
- **Lazy and safe.** Nothing touches `globalThis` before the first read or write; the area is opened in
  `try`/`catch` with a probe; memory replaces it when it cannot be opened (`persistent: false`) and on a server.
- **Changes everywhere.** Writes notify the subscribers of the same tab; the store listens to the `storage` event of
  other tabs from the first `subscribe` (`listen: false` turns it off).
- **Namespaces.** `clear()` and `keys()` see only the store's prefix; `Storage.clear()` is never called.
- **Plugins** in subpath exports, installed with `store.extend()`: `ttl`, `schema`, `version`, `codec`, `evict`,
  `lock`, `broadcast`. Those that keep metadata with a value share one envelope format, and a read runs decode,
  migrate, validate, then the expiry check. The format itself is decided by the ADR of the first such plugin.
- **Budget**: the core at most 1024 B min+gzip, a plugin at most 512 B (STORAGE-NFR-01, STORAGE-NFR-02).

## Consequences

- One API covers three areas, server rendering and tests (memory is the test double, no fake globals).
- The core stays under the smallest competitor only if TTL, schema, migrations and rich types stay out of it.
- A synchronous `get()` cannot run an asynchronous Standard Schema validator: such a validator gives the default and
  `ValidationError`.
- A read-modify-write across tabs is not atomic in the core; the `lock` plugin is the answer, and it is asynchronous.
- The future asynchronous package (IndexedDB) should mirror the handle API with Promises, so moving data there is a
  change of import, not of code.

## Alternatives considered

- localStorage only: sessionStorage has the same interface, so a second package would duplicate it.
- One package over every store, sync and async (unstorage, localforage): every call becomes a Promise, and React,
  Vue and Svelte need an async adapter and render the default first.
- Throwing like the native API: every call site needs `try`/`catch`, which is the main pain the module removes.
- Returning `{ data, error }` from `set()`: `data` would be the value the caller just passed.
- Cross-tab sync only as a plugin: every surveyed library listens by default, and users would miss it.
- A global key registry through declaration merging: invisible coupling; the per-key handle gives the same safety.
- A companion key for the expiry (lscache): two reads per get and two writes per set that are not atomic.
