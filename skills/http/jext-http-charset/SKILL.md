---
name: jext-http-charset
description: "Decode response text in the charset the server declares (windows-1251, koi8-r, shift_jis, iso-8859-1…) with the charset plugin of @metapraxis/jext-http. Use when an API or legacy server sends non-UTF-8 JSON, text, XML or CSV and the text comes out garbled."
---

# jext-http-charset

## When to use

A server declares `Content-Type: …; charset=windows-1251` (or another non-UTF-8 charset), and the decoded text is
garbled. The core reads text as UTF-8, as fetch does.

## Install

```ts
import { http } from '@metapraxis/jext-http';
import { charset } from '@metapraxis/jext-http/charset';

const api = http.extend({ use: [charset] });
```

## Use

```ts
const { data } = await api.get<Order[]>('/legacy/orders'); // charset=windows-1251 → correct Cyrillic
```

## Rules

- Decodes JSON, text, XML, CSV and the error body with `TextDecoder` in the declared charset.
- UTF-8 and responses without a charset are left alone.
- Attachments, `.as('blob')` and `.as('arrayBuffer')` keep their bytes.
- SSE and NDJSON stay UTF-8 (their specifications require it).
- An unknown charset gives `HttpError` "The response body could not be decoded" with a `RangeError` as `cause`.
- Without the plugin, every text is read as UTF-8.

## Common mistakes

- Converting `response.arrayBuffer()` by hand after a request: install the plugin, the decoder does it.
- Expecting a guess when the server declares no charset: nothing is guessed, the body is UTF-8.
