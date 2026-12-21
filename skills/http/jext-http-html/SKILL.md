---
name: jext-http-html
description: "Decode HTML responses into a DOM Document with the html plugin of @metapraxis/jext-http (DOMParser). Use when fetching text/html pages or fragments to query them in the browser."
---

# jext-http-html

## When to use

The server sends `text/html` as a `Document`, through `DOMParser`.

## Install

```ts
import { http } from '@metapraxis/jext-http';
import { html } from '@metapraxis/jext-http/html';

const api = http.extend({ use: [html] });
```

## Use

```ts
const { data: page } = await api.get<Document>('/article');
const title = page?.querySelector('h1')?.textContent;
const { data: fragment } = await api.get('/widget').as('html');
```

The format follows Content-Type; `.as()` forces it when the server sends the wrong type.

## Rules

- Needs `DOMParser`: a browser, or jsdom in tests. Plain Node has none.
- Scripts in the document do not run.
- Without the plugin, HTML comes back as a string.

## Common mistakes

- Using it in a Node server: read the HTML as text and use a server-side parser instead.
