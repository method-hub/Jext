---
name: jext-http-decoder
description: "Add your own response format (YAML, TOML, MessagePack, protobuf) to @metapraxis/jext-http with decoder({ name, accepts, read, rank }). Use when the built-in formats and plugins do not cover a Content-Type the app needs."
---

# jext-http-decoder

## When to use

The app reads a format no plugin covers, and wants it decoded in the same chain, by Content-Type and by `.as(name)`.

## Install

```ts
import { http } from '@metapraxis/jext-http';
import { decoder } from '@metapraxis/jext-http/decoder';
import YAML from 'yaml';

const yaml = decoder({
    name: 'yaml',
    accepts: ({ contentType }) => contentType.includes('yaml'),
    read: async (response): Promise<Config> => YAML.parse(await response.text()),
});

const api = http.extend({ use: [yaml] });
```

## Use

```ts
const { data: config } = await api.get('/config').as('yaml'); // Config
const { data } = await api.get<Config>('/config.yaml'); // by Content-Type
```

## Rules

- `name` is the format for `.as(name)`; `accepts({ contentType, disposition, response })` says whether the decoder
  takes a response; `read(response)` returns the data or a promise of it.
- `rank` orders decoders: lower is tried first. Default 115; JSON is 10, text is 120, so a custom decoder is tried
  before plain text.
- A `read` that throws gives `HttpError` "The response body could not be decoded" with the error as `cause`.
- The type of `.as(name)` is the return type of `read`.
- `all` does not include custom decoders; add them to `use` next to it.

## Common mistakes

- Matching `accepts` too widely (`() => true`): it would take JSON and text too if its rank is lower.
- Reading the body twice in `read`: a body can be read once.
