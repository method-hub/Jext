---
name: jext-http-binary
description: "Decode files and media with the binary plugin of @metapraxis/jext-http: attachments, images, audio, video as Blob, application/octet-stream as ArrayBuffer, .as('blob'), .as('arrayBuffer'). Use for downloads, images and binary protocols."
---

# jext-http-binary

## When to use

The server sends files and media as a `Blob` (`Content-Disposition: attachment`, `image/*`, `audio/*`, `video/*`), `application/octet-stream` as an `ArrayBuffer`.

## Install

```ts
import { http } from '@metapraxis/jext-http';
import { binary } from '@metapraxis/jext-http/binary';

const api = http.extend({ use: [binary] });
```

## Use

```ts
const { data: avatar } = await api.get<Blob>('/users/1/avatar.png');
img.src = URL.createObjectURL(avatar!);
const { data: file } = await api.get('/export').as('blob');
const { data: bytes } = await api.get('/model.bin').as('arrayBuffer');
```

The format follows Content-Type; `.as()` forces it when the server sends the wrong type.

## Rules

- An attachment is a `Blob` whatever its type, so a CSV download stays a file.
- With the charset plugin, attachments, `blob` and `arrayBuffer` keep their bytes.
- Without the plugin, these responses come back as a string.

## Common mistakes

- Reading a large download as a `Blob` to stream it: use `.as('response')` and read `data.body`.
