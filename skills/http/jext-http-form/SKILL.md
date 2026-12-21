---
name: jext-http-form
description: "Decode form responses with the form plugin of @metapraxis/jext-http: multipart/form-data as FormData, application/x-www-form-urlencoded as URLSearchParams. Use when a server answers with form-encoded bodies. Sending forms needs no plugin."
---

# jext-http-form

## When to use

The server sends responses in `multipart/form-data` as `FormData` and `application/x-www-form-urlencoded` as `URLSearchParams`.

## Install

```ts
import { http } from '@metapraxis/jext-http';
import { form } from '@metapraxis/jext-http/form';

const api = http.extend({ use: [form] });
```

## Use

```ts
const { data: params } = await api.get<URLSearchParams>('/oauth/token-info'); // urlencoded
const { data: form } = await api.get('/upload/echo').as('formData');
const { data: query } = await api.get('/legacy').as('urlencoded');
```

The format follows Content-Type; `.as()` forces it when the server sends the wrong type.

## Rules

- Only decoding needs the plugin. Sending works in the core: `.body(formData)` or `.body(new URLSearchParams(...))`.
- Without the plugin, these responses come back as a string.

## Common mistakes

- Installing the plugin to send a form: the core already sends `FormData` and `URLSearchParams` as they are.
