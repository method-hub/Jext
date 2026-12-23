---
name: jext-http-progress
description: "Track upload and download progress with the progress plugin of @metapraxis/jext-http: onUploadProgress through XMLHttpRequest, onDownloadProgress on any request. Use for file uploads with a progress bar or large downloads."
---

# jext-http-progress

## When to use

A UI shows how much of a file is uploaded or downloaded.

## Install

```ts
import { http } from '@metapraxis/jext-http';
import { progress } from '@metapraxis/jext-http/progress';

const api = http.extend({ use: [progress] });
```

## Use

```ts
await api.post('/files').body(file).onUploadProgress(({ loaded, total, percent }) => bar.set(percent));
await api.get('/report.csv').onDownloadProgress(({ loaded, total }) => show(loaded, total));
await api.put('/files/1', { body: file, onUploadProgress: render }); // as options
```

`Progress` is `{ loaded, total?, percent? }`.

## Rules

- `onUploadProgress` exists on `post`, `put`, `patch` and `delete`. The request then goes through `XMLHttpRequest`, because
  fetch cannot report upload progress in every browser. It needs a browser (or jsdom), not plain Node.
- `onDownloadProgress` works on every request through fetch.
- `total` and `percent` are known only when the size is known: `Content-Length` for a download, the body for an
  upload. Without them `loaded` still grows.
- Timeout, signal, headers, hooks and retry work the same through XHR.
- Without the plugin, the methods are not on the type; the options give an `HttpError` naming the plugin.

## Common mistakes

- Expecting `percent` on a compressed or chunked download without `Content-Length`: show `loaded` or a spinner.
- Using `onUploadProgress` in a Node script: there is no `XMLHttpRequest` there.
