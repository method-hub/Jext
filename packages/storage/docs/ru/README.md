# Архитектура @metapraxis/jext-storage

[English version](../en/README.md)

Как чтение и запись проходят через модуль, какие в нём будут классы и почему. Модуль пока предложение: публичные
интерфейсы есть в `src/Contract/`, классов ниже ещё нет. Решения: [`adr/`](../../adr/ru/README.md);
требования: [`spec/`](../../spec/ru/README.md).

## Главы

Пока одна глава. Каждый класс, когда его построят, получит здесь свою главу с шагами того, что он делает.

## В одном абзаце

`local.key('theme', 'light')` создаёт `Handle`: типизированный вид одного ключа `Namespace`. `Namespace` знает свою
область и префикс, но не открывает область до первого чтения или записи; тогда `Areas` открывает `localStorage` или
`sessionStorage` внутри `try`/`catch`, проверяет её пробной записью и отдаёт вместо неё `MemoryArea`, если это не
удалось или код работает на сервере. Чтение берёт сохранённую строку, возвращает закэшированное значение, если строка
та же, что в прошлый раз, а иначе декодирует её `Codec` ключа (по умолчанию JSON); любая неудача даёт значение по
умолчанию и `StorageError`, который строит `Failure`. Запись кодирует значение, вызывает `setItem` и сообщает
`Notifier`, а тот вызывает подписчиков ключа в этой вкладке; пока есть подписчики, `Notifier` слушает ещё и событие
`storage`, так что другие вкладки тоже покрыты. Исключений нет ([ADR 0001](../../adr/ru/0001-sync-typed-handles.md)).

## Классы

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

| Класс | Что делает |
| --- | --- |
| `Namespace` | Реализует `Store`: хранит область, префикс, плагины и обработчик ошибок; создаёт хэндлы; перечисляет и очищает только свои ключи. |
| `Handle` | Реализует `Key`: читает с кэшем по сырой строке, пишет, удаляет, подписывает. |
| `Areas` | Открывает область один раз на страницу, лениво, в `try`/`catch` с пробной записью; отдаёт `MemoryArea`, когда не может, и на сервере. |
| `MemoryArea` | `Map` за методами `Storage`, которые нужны модулю; общая для страницы, чтобы два хранилища над одной областью сходились. |
| `Notifier` | Хранит слушателей по полному ключу; вызывает их после записи на этой странице; слушает событие `storage` от первого слушателя до последнего и считает `key === null` сигналом «изменилось всё». |
| `JsonCodec` | `Codec` по умолчанию: `JSON.stringify` и `JSON.parse`. |
| `Failure` | Превращает то, что бросили платформа или кодек, в `StorageError`; узнаёт ошибку квоты по имени в любом движке. |

## Чтение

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

## Запись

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

## Плагины

Каждый плагин — subpath-экспорт (`@metapraxis/jext-storage/ttl`), который ставится через `store.extend(plugin)`; его
опции добавляются к `KeyOptions` в `key()`. Плагины, которые хранят метаданные рядом со значением (`ttl`, `version`),
делят один конверт, а чтение всегда идёт так: декодирование, миграция (`version`), проверка (`schema`), затем
проверка срока (`ttl`). Точки расширения и формат конверта появятся с первым плагином и его ADR.

| Плагин | Что добавляет |
| --- | --- |
| `ttl` | Срок жизни ключа, ленивое удаление просроченного, `purgeExpired()` |
| `schema` | Проверку прочитанных значений через Standard Schema |
| `version` | Версию значения и `migrate(value, fromVersion)` |
| `codec` | `Date`, `Map`, `Set`, `BigInt` без потерь |
| `evict` | Место после `QuotaExceededError`: сначала просроченные ключи, затем ближайшие к истечению |
| `lock` | Асинхронный `update(fn)` под Web Lock |
| `broadcast` | Изменения через `BroadcastChannel`, для области памяти и воркеров |
