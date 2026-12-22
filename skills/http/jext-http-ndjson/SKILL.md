---
name: jext-http-ndjson
description: "Read NDJSON and JSON Lines with the ndjson plugin of @metapraxis/jext-http: http.ndjson() streams parsed lines with for await, .as('ndjson') reads a whole response as an array. Use for log tails, long exports and streaming model output."
---

# jext-http-ndjson

## When to use

The server writes one JSON value per line (`application/x-ndjson`, JSON Lines), and the app wants each line as soon
as it arrives, or all lines as an array.

## Install

```ts
import { http } from '@metapraxis/jext-http';
import { ndjson } from '@metapraxis/jext-http/ndjson';

const api = http.extend({ use: [ndjson] });
```

## Use

```ts
for await (const log of api.ndjson<Log>('/logs')) {
    table.add(log); // each line, parsed, as soon as it arrives
}

const rows = api.ndjson<Row>('/export').method('POST').body({ from, to }).signal(controller.signal);

const { data: all } = await api.get<Log[]>('/logs.ndjson'); // the whole body as an array
const { data: forced } = await api.get('/logs').as('ndjson');
```

Chain of `ndjson()`: `.method()`, `.headers()`, `.query()`, `.body()`, `.signal()`. `.headers({ Authorization: undefined })`
removes a client header.

## Rules

- `api.ndjson()` is iterated with `for await`; errors are thrown from the loop.
- Empty lines are skipped; a line that is not JSON ends the stream with an error.
- There are no reconnects: a dropped stream is an error.
- Lines stay UTF-8 even with the charset plugin.
- Without the plugin, `api.ndjson` is not on the type and an NDJSON response comes back as a string.

## Common mistakes

- Using `api.ndjson()` for a small response: a normal `api.get()` already decodes it into an array.
