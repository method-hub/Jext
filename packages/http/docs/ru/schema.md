# Проверка данных: `.schema()`

[English version](../en/schema.md)

`http.get<User>()` это обещание разработчика: в рантайме его никто не проверяет, и когда API меняется, ошибка
вылезает далеко от запроса (`undefined is not a function` тремя компонентами ниже). Схема описывает форму данных.
Клиент проверяет по ней разобранные данные и возвращает результат схемы, а TypeScript выводит тип `data` из той
же схемы.

```ts
import { z } from 'zod'; // ставит пользователь, а не @metapraxis/jext-http

const User = z.object({ id: z.number(), name: z.string() });

const { data: user, error } = await http.get('/api/users/1').schema(User);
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

const { data: count } = await http.get('/api/count').schema(Positive); // count: number | null
```

## Файлы и что делает каждый

| Файл | Что это | Что делает | Кто использует |
| --- | --- | --- | --- |
| `src/Contract/StandardSchema.ts` | интерфейсы, тип | `StandardSchema`, `StandardProps`, `StandardResult`, `StandardIssue`, `StandardTypes` и `InferOutput<S>`, тип, который возвращает схема. | `.schema()`, `Http`, `ValidationError` |
| `src/Error/ValidationError.ts` | класс | `HttpError` с `issues` (все найденные проблемы) и `value` (разобранные данные, которые не прошли). В сообщении первая проблема. | `Http.validate()` |
| `src/Http.ts` | класс | `validate()`: вызывает схему после разбора и превращает её ответ в `Result`. | `send()` |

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
        -validate(data, schema, response) Promise~Result~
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
    Http ..> StandardSchema : calls validate()
    Http ..> ValidationError : issues
    HttpError <|-- ValidationError
```

## Жизнь проверенного ответа

```mermaid
sequenceDiagram
    participant C as caller
    participant R as FluentRequest
    participant H as Http
    participant D as Root or Picker
    participant S as schema

    C->>R: http.get(url).schema(User)
    C->>R: await
    R->>H: send(url, init, { schema: User })
    H->>H: fetch → Response 200
    H->>D: decode(response)
    D-->>H: data
    H->>S: User['~standard'].validate(data)
    alt { value }
        S-->>H: { value }
        H-->>C: { data: value, error: null }
    else { issues }
        S-->>H: { issues }
        H-->>C: { data: null, error: ValidationError(issues, data) }
    else validate throws
        S-->>H: throws
        H-->>C: { data: null, error: HttpError(cause) }
    end
    Note over H: 4xx, 5xx, no response or an undecodable body → the schema is not called
```

1. Сначала ответ разбирается: через `Root` или через `Picker`, если задан и `.as()`. Поэтому `.as('csv')` и
   `.schema(Rows)` сочетаются, и схема получает `string[][]`.
2. До схемы доходит только разобранный ответ 2xx. Статус ошибки, отсутствие ответа или ошибка разбора
   возвращают свой `HttpError` раньше, и `validate()` не вызывается.
3. `Http` ждёт `validate()` через `await`, поэтому схемы с асинхронными проверками тоже работают.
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

`schema<S extends StandardSchema>(schema: S): HttpRequest<InferOutput<S>, E>`, где
`InferOutput<S> = NonNullable<S['~standard']['types']>['output']`. Zod, Valibot и ArkType заполняют `types`,
поэтому тип `data` берётся из схемы и заменяет `T` запроса:

```ts
http.get<User>(url).schema(Admin); // HttpRequest<Admin['output']>: побеждает схема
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
| `Http.send` со схемой | `tests/Unit/Http/Http.send.schema.*`: данные подходят (возвращается значение схемы), проблемы, асинхронный `validate`, схема бросает, не вызывается для статуса ошибки и для тела, которое не разбирается |
| `FluentRequest.schema` | `tests/Unit/Request/FluentRequest/FluentRequest.schema.*`: что доходит до `send()`, выведенный тип (`@ts-expect-error`) |
| `http` против локального сервера | `tests/Feature/Http/Http.schema.*`, `Http.as.schema` |
| по сети | `tests/Integration/Http/Http.get.schema.issues` |
