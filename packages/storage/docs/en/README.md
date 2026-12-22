# @metapraxis/jext-storage architecture

[Русская версия](../ru/README.md)

How a read and a write go through the module, which classes it will have and why. The module is a proposal: the
public interfaces exist in `src/Contract/`, the classes below do not yet. Decisions: [`adr/`](../../adr/en/README.md);
requirements: [`spec/`](../../spec/en/README.md).

## Chapters

One chapter for now. Each class, when it is built, gets its own chapter here, with the steps of what it does.

## In one paragraph

`local.key('theme', 'light')` makes a `Handle`: a typed view of one key of a `Namespace`. The `Namespace` knows its
area and prefix but does not open the area until the first read or write; then `Areas` opens `localStorage` or
`sessionStorage` inside `try`/`catch`, checks it with a probe write, and hands back a `MemoryArea` instead when that
fails or the code runs on a server. A read takes the stored string, returns the cached value if the string is the
same as last time, and otherwise decodes it with the key's `Codec` (JSON by default); any failure gives the default
and a `StorageError` made by `Failure`. A write encodes the value, calls `setItem`, and tells the `Notifier`, which
calls the subscribers of the key in this tab; the `Notifier` also listens to the `storage` event while anyone is
subscribed, so the other tabs are covered too. Nothing is thrown ([ADR 0001](../../adr/en/0001-sync-typed-handles.md)).

## Classes

```mermaid
classDiagram
    direction LR
    class Store {
        <<interface>>
        key(name, fallback) Key
        namespace(prefix) Store
        subscribe(listener) Unsubscribe
        extend(...plugins) Store
    }
    class Key {
        <<interface>>
        get() T
        read() Read
        set(value) Written
        remove() void
        subscribe(listener) Unsubscribe
    }
    class Namespace {
        -area: Area
        -prefix: string
        -areas: Areas
        -notifier: Notifier
    }
    class Handle {
        -name: string
        -fallback: T
        -codec: Codec
        -raw: string | null
        -value: T
    }
    class Areas {
        +open(area) Storage
        +persistent(area) boolean
    }
    class MemoryArea {
        -values: Map
    }
    class Notifier {
        +emit(key) void
        +on(key, listener) Unsubscribe
    }
    class JsonCodec
    class Failure {
        +of(error, key) StorageError
    }
    Store <|.. Namespace
    Key <|.. Handle
    Namespace --> Areas
    Namespace --> Notifier
    Namespace ..> Handle : makes
    Handle --> Namespace
    Handle --> JsonCodec
    Areas ..> MemoryArea : fallback
    Namespace ..> Failure
```

| Class | What it does |
| --- | --- |
| `Namespace` | Implements `Store`: keeps the area, the prefix, the plugins and the error callback; makes handles; lists and clears only its own keys. |
| `Handle` | Implements `Key`: reads with a cache by the raw string, writes, removes, subscribes. |
| `Areas` | Opens an area once per page, lazily, in `try`/`catch` with a probe; gives `MemoryArea` when it cannot, and on a server. |
| `MemoryArea` | A `Map` behind the `Storage` methods the module uses; shared by the page, so two stores over the same area agree. |
| `Notifier` | Keeps the listeners per full key; calls them after a write of this page; listens to the `storage` event from the first listener to the last, and treats `key === null` as "everything changed". |
| `JsonCodec` | The default `Codec`: `JSON.stringify` and `JSON.parse`. |
| `Failure` | Turns what the platform or a codec threw into a `StorageError`; recognises a quota error by its name in every engine. |

## A read

```mermaid
sequenceDiagram
    participant App
    participant Handle
    participant Areas
    participant Storage
    App->>Handle: get()
    Handle->>Areas: open(area)
    Areas-->>Handle: localStorage, or MemoryArea
    Handle->>Storage: getItem(prefix + name)
    Storage-->>Handle: raw string or null
    alt null
        Handle-->>App: default
    else the same string as last time
        Handle-->>App: the cached value
    else a new string
        Handle->>Handle: codec.decode(raw), plugins
        Handle-->>App: the value, or the default and onError(DecodeError)
    end
```

## A write

```mermaid
sequenceDiagram
    participant App
    participant Handle
    participant Storage
    participant Notifier
    App->>Handle: set(value)
    Handle->>Handle: codec.encode(value), plugins
    Handle->>Storage: setItem(prefix + name, raw)
    alt thrown
        Handle-->>App: { error: QuotaExceededError }
    else written
        Handle->>Notifier: emit(prefix + name)
        Notifier-->>App: listeners of this tab
        Handle-->>App: { error: null }
    end
    Note over Notifier: other tabs get the native storage event, and their Notifier calls their listeners
```

## Plugins

Each plugin is a subpath export (`@metapraxis/jext-storage/ttl`) installed with `store.extend(plugin)`; its options
join `KeyOptions` on `key()`. Plugins that store metadata with a value (`ttl`, `version`) share one envelope, and a
read always runs decode, migrate (`version`), validate (`schema`), then the expiry check (`ttl`). The extension points
and the envelope format come with the first plugin and its ADR.

| Plugin | Adds |
| --- | --- |
| `ttl` | A lifetime per key, lazy removal of expired values, `purgeExpired()` |
| `schema` | Validation of read values with Standard Schema |
| `version` | A version per value and `migrate(value, fromVersion)` |
| `codec` | `Date`, `Map`, `Set`, `BigInt` without loss |
| `evict` | Room after `QuotaExceededError`: expired keys first, then those closest to expiry |
| `lock` | An async `update(fn)` under a Web Lock |
| `broadcast` | Changes through `BroadcastChannel`, for the memory area and workers |
