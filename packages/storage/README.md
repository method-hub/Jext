# @metapraxis/jext-storage

[Русская версия](RUADME.md)

> **A proposal.** The API below is designed, not built yet: [issue #159](https://github.com/method-hub/Jext/issues/159),
> [ADR 0001](adr/en/0001-sync-typed-handles.md), [specification](spec/en/README.md). Nothing is published.

Typed `localStorage` and `sessionStorage` that never throw, notify every tab and fit in under 1 KB.

```ts
import { local } from '@metapraxis/jext-storage';

const theme = local.key('theme', 'light' as 'light' | 'dark');

theme.get(); // 'light' on the first visit, on a server, or when the stored value is broken
theme.set('dark'); // { error: null }, or { error: { name: 'QuotaExceededError', … } } when the area is full
theme.subscribe(() => paint(theme.get())); // this tab and the others
```

## Why

The native API throws in four places: reading `window.localStorage` itself (blocked cookies, a sandboxed iframe,
Node.js 26), `JSON.parse` of a foreign value, `JSON.stringify` of a `BigInt`, and `setItem` over the quota. It stores
only strings, never tells the tab that wrote about the change, and `clear()` wipes every app on the origin. The
libraries that fix this are either unmaintained, untyped, or tied to one framework.

## Areas

| Store | Area |
| --- | --- |
| `local` | `localStorage` |
| `session` | `sessionStorage` |
| `createStore({ area: 'memory' })` | a `Map` of the page; also the fallback when an area is unavailable, and the area on a server |

`store.persistent` is `false` when the values live in memory instead of the requested area.

## Keys

```ts
const count = local.key('count', 0); // Key<number>

count.set((n) => n + 1);
count.set(undefined); // removes the key
const { data, error, stored } = count.read(); // why the default came back, if it did
```

Declare the keys of an app in one place and keep them under a prefix:

```ts
import { createStore } from '@metapraxis/jext-storage';

const app = createStore<{ theme: 'light' | 'dark'; token: string }>({ namespace: 'app' });

app.get('theme'); // 'light' | 'dark' | undefined
app.clear(); // removes app:* only
```

## Changes

`key.subscribe(listener)` and `store.subscribe(listener)` hear the writes of this tab and of the other tabs (the
native `storage` event reaches only the others). `createStore({ listen: false })` stops listening to the other tabs.
A handle works with React as it is:

```ts
const value = useSyncExternalStore(theme.subscribe, theme.get, theme.get);
```

## Errors

Nothing is thrown. `set()` returns `{ error }`, `read()` returns `{ data, error, stored }`, and every error also goes
to `onError` of the store. `error.name` is one of `QuotaExceededError`, `SecurityError`, `EncodeError`,
`DecodeError`, `ValidationError`.

## Plugins (planned)

| Import | Adds |
| --- | --- |
| `@metapraxis/jext-storage/ttl` | `key('session', null, { ttl: 3_600_000 })`: values that expire |
| `@metapraxis/jext-storage/schema` | `schema`: validation of read values with any Standard Schema library |
| `@metapraxis/jext-storage/version` | `version` and `migrate`: stored shapes that change between releases |
| `@metapraxis/jext-storage/codec` | `Date`, `Map`, `Set`, `BigInt` without loss |
| `@metapraxis/jext-storage/evict` | room on a full area: expired keys go first |
| `@metapraxis/jext-storage/lock` | `await key.update(fn)` under a Web Lock, safe across tabs |
| `@metapraxis/jext-storage/broadcast` | changes of the memory area across tabs and workers |

```ts
import { ttl } from '@metapraxis/jext-storage/ttl';

const rates = local.extend(ttl).key('rates', [] as number[], { ttl: 60_000 });
```

## Not here

IndexedDB, cookies and the Cache API are asynchronous; they will be a separate package.
