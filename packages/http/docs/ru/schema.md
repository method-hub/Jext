# Проверка данных: `.schema()`

[English version](../en/schema.md)

`http.get<User>()` это обещание разработчика: в рантайме его никто не проверяет, и когда API меняется, ошибка
вылезает далеко от запроса (`undefined is not a function` тремя компонентами ниже). Схема описывает форму данных.
Клиент проверяет по ней разобранные данные и возвращает результат схемы, а TypeScript выводит тип `data` из той
же схемы. Проверка данных — это плагин schema ([ADR 0019](../../adr/ru/0019-schema-plugin.md)): приложение, которое
ничего не проверяет, его не скачивает.

```ts
import { http, ValidationError } from '@metapraxis/jext-http';
import { schema } from '@metapraxis/jext-http/schema';
import { z } from 'zod'; // ставит пользователь, а не @metapraxis/jext-http

const api = http.extend({ use: [schema] });
const User = z.object({ id: z.number(), name: z.string() });

const { data: user, error } = await api.get('/api/users/1').schema(User);
// user: { id: number; name: string } | null, <User> не нужен

if (error instanceof ValidationError) {
    console.log(error.issues); // [{ message: 'Expected number, received string', path: ['id'] }]
}
```

## Standard Schema: почему нет зависимости

Zod, Valibot, ArkType и другие библиотеки реализуют один общий интерфейс,
[Standard Schema](https://standardschema.dev). У любого объекта схемы есть свойство `'~standard'`:

```ts
interface StandardSchema<Input, Output> {
    readonly '~standard': {
        readonly version: 1;
        readonly vendor: string; // 'zod', 'valibot'…
        readonly validate: (value: unknown) => StandardResult<Output> | Promise<StandardResult<Output>>;
        readonly types?: { readonly input: Input; readonly output: Output }; // только для TypeScript
    };
}

type StandardResult<Output> =
    | { readonly value: Output; readonly issues?: undefined } // данные подходят
    | { readonly issues: ReadonlyArray<StandardIssue> }; // не подходят

interface StandardIssue {
    readonly message: string;
    readonly path?: ReadonlyArray<PropertyKey | { readonly key: PropertyKey }>;
}
```

Сама спецификация это только эти типы, и её авторы предлагают их копировать. Они лежат в
`src/Contract/StandardSchema.ts`. Клиент не импортирует ни одну библиотеку схем: он вызывает `validate()` у
объекта, который передал вызывающий код. Подходит любой объект такой формы, в том числе написанный руками:

```ts
const Positive: StandardSchema<unknown, number> = {
    '~standard': {
        version: 1,
        vendor: 'my-app',
        validate: (value) =>
            typeof value === 'number' && value > 0 ? { value } : { issues: [{ message: 'Expected a positive number' }] },
    },
};

const { data: count } = await api.get('/api/count').schema(Positive); // count: number | null
```

## Файлы и что делает каждый

| Файл | Что это | Что делает | Кто использует |
| --- | --- | --- | --- |
| `src/Contract/StandardSchema.ts` | интерфейсы, тип | `StandardSchema`, `StandardProps`, `StandardResult`, `StandardIssue`, `StandardTypes` и `InferOutput<S>`, тип, который возвращает схема. | `.schema()`, `Http`, `ValidationError` |
| `src/Error/ValidationError.ts` | класс | `HttpError` с `issues` (все найденные проблемы) и `value` (разобранные данные, которые не прошли). В сообщении первая проблема. Его экспортирует ядро, поэтому для `instanceof` плагин не нужен. | `Validator` |
| `plugins/schema.ts` | плагин | `{ name: 'schema', check }`, тип `Plugin<'schema'>`: добавляет `.schema()` и опцию `schema`. | `http.extend({ use: [schema] })` |
| `src/Delivery/Validator.ts` | класс | `Validator.check()`: вызывает схему и превращает её ответ в `Result`; никогда не бросает. | плагин schema |
| `src/Root/Kit.ts` | класс | `check()`: проверка установленного плагина или `Kit.missing('schema')`. | `Http` |
| `src/Http.ts` | класс | `success()`: разбирает ответ, затем вызывает `kit.check()`, если у запроса есть схема; отсутствие плагина становится `error`. | `send()` |

## Классы

```mermaid
classDiagram
    direction LR

    class FluentRequest~T~ {
        +schema(schema) FluentRequest
    }

    class Http {
        +send(url, init, options) Promise~Result~
        -success(response, decoding) Promise~Result~
    }

    class Kit {
        +check(data, schema, response) Promise~Result~
    }

    class Validator {
        +check(data, schema, response)$ Promise~Result~
    }

    class StandardSchema~Input, Output~ {
        <<interface>>
        +~standard StandardProps
    }

    class StandardProps~Input, Output~ {
        <<interface>>
        version: 1
        vendor: string
        +validate(value) StandardResult
        types: StandardTypes
    }

    class HttpError~E~ {
        +status number
        +response Response or null
        +data E or null
        +cause unknown
    }

    class ValidationError~E~ {
        +issues StandardIssue[]
        +value unknown
        -describe(issues)$ string
    }

    StandardSchema *-- StandardProps
    FluentRequest ..> StandardSchema : passes to send()
    Http ..> Kit : check()
    Kit ..> Validator : the schema plugin
    Validator ..> StandardSchema : calls validate()
    Validator ..> ValidationError : issues
    HttpError <|-- ValidationError
```

## Жизнь проверенного ответа

```mermaid
sequenceDiagram
    participant C as caller
    participant R as FluentRequest
    participant H as Http
    participant D as Root or Picker
    participant V as Validator
    participant S as schema

    C->>R: api.get(url).schema(User)
    C->>R: await
    R->>H: send(url, init, { schema: User })
    H->>H: fetch → Response 200
    H->>D: decode(response)
    D-->>H: data
    H->>V: kit.check(data, User, response)
    V->>S: User['~standard'].validate(data)
    alt { value }
        S-->>V: { value }
        V-->>C: { data: value, error: null }
    else { issues }
        S-->>V: { issues }
        V-->>C: { data: null, error: ValidationError(issues, data) }
    else validate throws
        S-->>V: throws
        V-->>C: { data: null, error: HttpError(cause) }
    end
    Note over H: 4xx, 5xx, no response or an undecodable body → the schema is not called
```

1. Сначала ответ разбирается: через `Root` или через `Picker`, если задан и `.as()`. Поэтому `.as('csv')` и
   `.schema(Rows)` сочетаются, и схема получает `string[][]`.
2. До схемы доходит только разобранный ответ 2xx. Статус ошибки, отсутствие ответа или ошибка разбора
   возвращают свой `HttpError` раньше, и `validate()` не вызывается.
3. `Validator` ждёт `validate()` через `await`, поэтому схемы с асинхронными проверками тоже работают. Без плагина
   `kit.check()` бросает `Kit.missing('schema')` внутри `try` в `success()`, и вызывающий получает в `error`
   `HttpError('No plugin adds "schema": …')`; у такого клиента в TypeScript нет `.schema()`, а опция имеет тип `never`.
4. `{ value }` становится `data`. Это значение, которое вернула схема, а не разобранное: схема, которая
   выкидывает лишние ключи, превращает строки в даты или ставит значения по умолчанию, меняет `data`.
5. `{ issues }` становится `ValidationError`. Если `validate()` бросает, это обычный `HttpError` с ошибкой в
   `cause`, чтобы сломанную схему не приняли за сломанные данные.

## `ValidationError`

| Поле | Значение |
| --- | --- |
| `name` | `'ValidationError'` |
| `message` | первая проблема с путём: `users.0.name: Expected string (and 2 more)`; `The response did not match the schema`, если список пуст |
| `issues` | все `StandardIssue`, которые вернула схема |
| `value` | разобранные данные, которые не прошли |
| `status`, `response` | ответа 2xx |
| `data` | `null`: тела ошибки нет |

Путь соединяет сегменты точками; для сегмента вида `{ key }` берётся ключ. Проблема без пути даёт просто
сообщение.

## Типы: `InferOutput`

`schema<S extends StandardSchema>(schema: S): Chained<InferOutput<S>, E, F, B>` (в `RequestSchema`, только у клиента с плагином), где
`InferOutput<S> = NonNullable<S['~standard']['types']>['output']`. Zod, Valibot и ArkType заполняют `types`,
поэтому тип `data` берётся из схемы и заменяет `T` запроса:

```ts
api.get<User>(url).schema(Admin); // HttpRequest<Admin['output']>: побеждает схема
```

Схема, написанная руками, получает тип из своей аннотации (`StandardSchema<unknown, number>` выше). `schema` в
объекте опций проверяет так же, но тип не меняет (см. [Объект опций = цепочка](requests.md#объект-опций--цепочка)).

## По шагам

Схема `User` проверяет `{ id: number, name: string }` и выкидывает остальные ключи.

| Тело ответа 200 | `data` | `error` |
| --- | --- | --- |
| `{"id":1,"name":"Alice","extra":true}` | `{ id: 1, name: 'Alice' }` | `null` |
| `{"id":"1"}` | `null` | `ValidationError`, `value: { id: '1' }`, сообщение `id: Expected number (and 1 more)` |
| `<html>` с `.as('json')` | `null` | `HttpError` 'The response body could not be decoded'; схема не вызывается |
| 404 `{"message":"Not found"}` | `null` | `HttpError` 404 с `data: { message: 'Not found' }`; схема не вызывается |

## Где это протестировано

| Что | Тесты |
| --- | --- |
| `ValidationError` | `tests/Unit/Error/ValidationError/`: поля, путь в сообщении, `(and N more)`, без пути, без проблем |
| `Validator` | `tests/Unit/Delivery/Validator/`: данные подходят (возвращается значение схемы), проблемы, асинхронный `validate`, схема бросает |
| `Kit.check` | `tests/Unit/Root/Kit/Kit.check.*`: проверка плагина, ошибка без него |
| `Http.send` со схемой | `tests/Unit/Http/Http.send.schema.*`: результат плагина, нет плагина, не вызывается для статуса ошибки и для тела, которое не разбирается |
| типы | `tests/Unit/Http/Http.extend.use.types.schema`: `.schema()` и опция только с плагином |
| без плагина | `tests/Feature/Http/Http.core.schema` |
| `FluentRequest.schema` | `tests/Unit/Request/FluentRequest/FluentRequest.schema.*`: что доходит до `send()`, выведенный тип (`@ts-expect-error`) |
| `http` против локального сервера | `tests/Feature/Http/Http.schema.*`, `Http.as.schema` |
| по сети | `tests/Integration/Http/Http.get.schema.issues` |
