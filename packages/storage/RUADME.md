# @metapraxis/jext-storage

[English version](README.md)

> **Предложение.** API ниже спроектирован, но ещё не построен: [issue #159](https://github.com/method-hub/Jext/issues/159),
> [ADR 0001](adr/ru/0001-sync-typed-handles.md), [спецификация](spec/ru/README.md). Ничего не опубликовано.

Типизированные `localStorage` и `sessionStorage`, которые не бросают исключений, уведомляют все вкладки и весят меньше
1 КБ.

```ts
import { local } from '@metapraxis/jext-storage';

const theme = local.key('theme', 'light' as 'light' | 'dark');

theme.get(); // 'light' при первом визите, на сервере или когда сохранённое значение испорчено
theme.set('dark'); // { error: null } или { error: { name: 'QuotaExceededError', … } }, когда область заполнена
theme.subscribe(() => paint(theme.get())); // эта вкладка и другие
```

## Зачем

Нативный API бросает исключения в четырёх местах: при чтении самого `window.localStorage` (заблокированные cookies,
iframe в песочнице, Node.js 26), в `JSON.parse` чужого значения, в `JSON.stringify` значения `BigInt` и в `setItem`
сверх квоты. Он хранит только строки, не сообщает вкладке, которая писала, об изменении, а `clear()` стирает все
приложения источника. Библиотеки, которые это исправляют, либо заброшены, либо не типизированы, либо привязаны к
одному фреймворку.

## Области

| Хранилище | Область |
| --- | --- |
| `local` | `localStorage` |
| `session` | `sessionStorage` |
| `createStore({ area: 'memory' })` | `Map` страницы; ещё и запасная область, когда нужная недоступна, и область на сервере |

`store.persistent` равно `false`, когда значения лежат в памяти, а не в запрошенной области.

## Ключи

```ts
const count = local.key('count', 0); // Key<number>

count.set((n) => n + 1);
count.set(undefined); // удаляет ключ
const { data, error, stored } = count.read(); // почему вернулось значение по умолчанию, если вернулось
```

Ключи приложения можно объявить в одном месте и держать под префиксом:

```ts
import { createStore } from '@metapraxis/jext-storage';

const app = createStore<{ theme: 'light' | 'dark'; token: string }>({ namespace: 'app' });

app.get('theme'); // 'light' | 'dark' | undefined
app.clear(); // удаляет только app:*
```

## Изменения

`key.subscribe(listener)` и `store.subscribe(listener)` слышат записи этой вкладки и других (нативное событие
`storage` приходит только в другие). `createStore({ listen: false })` перестаёт слушать другие вкладки. Хэндл работает
с React как есть:

```ts
const value = useSyncExternalStore(theme.subscribe, theme.get, theme.get);
```

## Ошибки

Исключений нет. `set()` возвращает `{ error }`, `read()` возвращает `{ data, error, stored }`, и каждая ошибка уходит
ещё и в `onError` хранилища. `error.name` — одно из `QuotaExceededError`, `SecurityError`, `EncodeError`,
`DecodeError`, `ValidationError`.

## Плагины (в плане)

| Импорт | Что добавляет |
| --- | --- |
| `@metapraxis/jext-storage/ttl` | `key('session', null, { ttl: 3_600_000 })`: значения со сроком жизни |
| `@metapraxis/jext-storage/schema` | `schema`: проверку прочитанных значений любой библиотекой Standard Schema |
| `@metapraxis/jext-storage/version` | `version` и `migrate`: формы данных, которые меняются между релизами |
| `@metapraxis/jext-storage/codec` | `Date`, `Map`, `Set`, `BigInt` без потерь |
| `@metapraxis/jext-storage/evict` | место в заполненной области: сначала уходят просроченные ключи |
| `@metapraxis/jext-storage/lock` | `await key.update(fn)` под Web Lock, безопасно между вкладками |
| `@metapraxis/jext-storage/broadcast` | изменения области памяти между вкладками и воркерами |

```ts
import { ttl } from '@metapraxis/jext-storage/ttl';

const rates = local.extend(ttl).key('rates', [] as number[], { ttl: 60_000 });
```

## Чего здесь нет

IndexedDB, cookies и Cache API асинхронные; они будут отдельным пакетом.
