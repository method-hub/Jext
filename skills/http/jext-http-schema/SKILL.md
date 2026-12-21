---
name: jext-http-schema
description: "Validate and type response data with any Standard Schema (Zod, Valibot, ArkType) using the schema plugin of @metapraxis/jext-http: .schema(S) and ValidationError. Use when response data must be checked at runtime or typed from a schema."
---

# jext-http-schema

## When to use

The data from the server must be checked at runtime, and its type should come from the schema.

## Install

```ts
import { http, ValidationError } from '@metapraxis/jext-http';
import { schema } from '@metapraxis/jext-http/schema';
import { z } from 'zod';

const api = http.extend({ use: [schema] });
const User = z.object({ id: z.number(), name: z.string() });
```

## Use

```ts
const { data: user, error } = await api.get('/users/1').schema(User); // user: { id: number; name: string }

if (error instanceof ValidationError) {
    console.log(error.issues, error.value); // what did not match, and the decoded value
}

await api.get('/users/1', { schema: User }); // as an option: validated, but the type is not inferred
```

## Rules

- Any library that implements Standard Schema works: Zod 3.24+, Valibot 1+, ArkType 2+ and others.
- A mismatch gives `ValidationError` (a subclass of `HttpError`) in `error`, with `issues` and `value`; nothing is
  thrown.
- The schema checks the decoded data of a success; an error body is not validated.
- The output type of the schema becomes the type of `data`; transforms of the schema apply.
- Prefer `.schema()` over the option: only the chain method infers the type.
- Without the plugin, `.schema()` is not on the type; the option gives an `HttpError` naming the plugin.

## Common mistakes

- Passing a generic and a schema at once (`get<User>(url).schema(User)`): let the schema give the type.
- Calling `User.parse(data)` after the request: the plugin already did it and returned the issues without a throw.
