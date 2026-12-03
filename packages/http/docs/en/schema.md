# Validating the data: `.schema()`

[Русская версия](../ru/schema.md)

`http.get<User>()` is a promise of the developer: nothing checks it at runtime, and when the API changes the error
appears far from the request (`undefined is not a function` three components later). A schema describes the
shape of the data. The client checks the decoded data with it and returns the result of the schema, and
TypeScript infers the type of `data` from the same schema. Validation is the schema plugin
([ADR 0019](../../adr/en/0019-schema-plugin.md)): an app that does not validate does not download it.

```ts
import { http, ValidationError } from '@metapraxis/jext-http';
import { schema } from '@metapraxis/jext-http/schema';
import { z } from 'zod'; // installed by the user, not by @metapraxis/jext-http

const api = http.extend({ use: [schema] });
const User = z.object({ id: z.number(), name: z.string() });

const { data: user, error } = await api.get('/api/users/1').schema(User);
// user: { id: number; name: string } | null, no <User> needed

if (error instanceof ValidationError) {
    console.log(error.issues); // [{ message: 'Expected number, received string', path: ['id'] }]
}
```

## Standard Schema: why there is no dependency

Zod, Valibot, ArkType and other libraries implement one common interface,
[Standard Schema](https://standardschema.dev). Every schema object has a property `'~standard'`:

```ts
interface StandardSchema<Input, Output> {
    readonly '~standard': {
        readonly version: 1;
        readonly vendor: string; // 'zod', 'valibot'…
        readonly validate: (value: unknown) => StandardResult<Output> | Promise<StandardResult<Output>>;
        readonly types?: { readonly input: Input; readonly output: Output }; // for TypeScript only
    };
}

type StandardResult<Output> =
    | { readonly value: Output; readonly issues?: undefined } // valid
    | { readonly issues: ReadonlyArray<StandardIssue> }; // invalid

interface StandardIssue {
    readonly message: string;
    readonly path?: ReadonlyArray<PropertyKey | { readonly key: PropertyKey }>;
}
```

The specification is only these types, and its authors suggest copying them. They live in
`src/Contract/StandardSchema.ts`. The client never imports a schema library: it calls `validate()` on the object
the caller passed. Any object of this shape works, including one written by hand:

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

## The files and what each one does

| File | Kind | What it does | Who uses it |
| --- | --- | --- | --- |
| `src/Contract/StandardSchema.ts` | interfaces, type | `StandardSchema`, `StandardProps`, `StandardResult`, `StandardIssue`, `StandardTypes`, and `InferOutput<S>`, the type a schema returns. | `.schema()`, `Http`, `ValidationError` |
| `src/Error/ValidationError.ts` | class | `HttpError` with `issues` (every problem) and `value` (the decoded data that failed). Its message names the first issue. Exported by the core, so `instanceof` needs no plugin. | `Validator` |
| `plugins/schema.ts` | plugin | `{ name: 'schema', check }`, typed `Plugin<'schema'>`: adds `.schema()` and the `schema` option. | `http.extend({ use: [schema] })` |
| `src/Delivery/Validator.ts` | class | `Validator.check()`: calls the schema and turns its answer into `Result`; never throws. | the schema plugin |
| `src/Root/Kit.ts` | class | `check()`: the check of the installed plugin, or `Kit.missing('schema')`. | `Http` |
| `src/Http.ts` | class | `success()`: decodes, then calls `kit.check()` when the request has a schema; a missing plugin becomes `error`. | `send()` |

## Classes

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

## The life of a validated response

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

1. The response is decoded first: by `Root`, or by `Picker` when `.as()` is also given. So `.as('csv')` and
   `.schema(Rows)` combine, and the schema gets `string[][]`.
2. Only a decoded 2xx response reaches the schema. An error status, a missing response or a decoding error
   returns its `HttpError` before, and `validate()` is never called.
3. `Validator` awaits `validate()`, so a schema with async checks works too. Without the plugin `kit.check()` throws
   `Kit.missing('schema')` inside the `try` of `success()`, and the caller gets `HttpError('No plugin adds "schema": …')`
   in `error`; TypeScript has no `.schema()` on such a client and gives the option the type `never`.
4. `{ value }` becomes `data`. It is the value the schema returned, not the decoded one: a schema that drops
   unknown keys, converts strings to dates or sets defaults changes `data`.
5. `{ issues }` becomes a `ValidationError`. A `validate()` that throws becomes a plain `HttpError` with the error
   in `cause`, so a broken schema is not mistaken for broken data.

## `ValidationError`

| Field | Value |
| --- | --- |
| `name` | `'ValidationError'` |
| `message` | the first issue with its path: `users.0.name: Expected string (and 2 more)`; `The response did not match the schema` when the list is empty |
| `issues` | every `StandardIssue` the schema returned |
| `value` | the decoded data that did not pass |
| `status`, `response` | of the 2xx response |
| `data` | `null`: there is no error body |

The path joins its segments with dots; a segment given as `{ key }` uses the key. A message without a path is
the bare message.

## Types: `InferOutput`

`schema<S extends StandardSchema>(schema: S): Chained<InferOutput<S>, E, F, B>` (in `RequestSchema`, only on a client with the plugin), where
`InferOutput<S> = NonNullable<S['~standard']['types']>['output']`. Zod, Valibot and ArkType fill `types`, so the
type of `data` comes from the schema and replaces the `T` of the request:

```ts
api.get<User>(url).schema(Admin); // HttpRequest<Admin['output']>: the schema wins
```

A hand-written schema gets the type from its annotation (`StandardSchema<unknown, number>` above). `schema` in the
options object validates the same way, but does not change the type (see [Options object = chain](requests.md#options-object--chain)).

## Step by step

The schema `User` checks `{ id: number, name: string }` and drops other keys.

| Body of the 200 response | `data` | `error` |
| --- | --- | --- |
| `{"id":1,"name":"Alice","extra":true}` | `{ id: 1, name: 'Alice' }` | `null` |
| `{"id":"1"}` | `null` | `ValidationError`, `value: { id: '1' }`, message `id: Expected number (and 1 more)` |
| `<html>` with `.as('json')` | `null` | `HttpError` 'The response body could not be decoded'; the schema is not called |
| 404 `{"message":"Not found"}` | `null` | `HttpError` 404 with `data: { message: 'Not found' }`; the schema is not called |

## Where it is tested

| What | Tests |
| --- | --- |
| `ValidationError` | `tests/Unit/Error/ValidationError/`: fields, the path in the message, `(and N more)`, no path, no issues |
| `Validator` | `tests/Unit/Delivery/Validator/`: valid (the value of the schema is returned), issues, async `validate`, a throwing schema |
| `Kit.check` | `tests/Unit/Root/Kit/Kit.check.*`: the check of the plugin, the error without it |
| `Http.send` with a schema | `tests/Unit/Http/Http.send.schema.*`: the result of the plugin, no plugin, not called for an error status or an undecodable body |
| the types | `tests/Unit/Http/Http.extend.use.types.schema`: `.schema()` and the option only with the plugin |
| no plugin | `tests/Feature/Http/Http.core.schema` |
| `FluentRequest.schema` | `tests/Unit/Request/FluentRequest/FluentRequest.schema.*`: what reaches `send()`, the inferred type (`@ts-expect-error`) |
| `http` against a local server | `tests/Feature/Http/Http.schema.*`, `Http.as.schema` |
| over the wire | `tests/Integration/Http/Http.get.schema.issues` |
