---
name: jext-http-xml
description: "Decode XML responses into objects with the xml plugin of @metapraxis/jext-http (uses fast-xml-parser). Use when an API returns application/xml or text/xml, RSS, Atom or SOAP-like bodies."
---

# jext-http-xml

## When to use

The server sends xML (`application/xml`, `text/xml`, `+xml`) as an object, through `fast-xml-parser`.

## Install

```sh
npm i fast-xml-parser # an optional peer dependency: the plugin needs it
```

```ts
import { http } from '@metapraxis/jext-http';
import { xml } from '@metapraxis/jext-http/xml';

const api = http.extend({ use: [xml] });
```

## Use

```ts
const { data: feed } = await api.get<Rss>('/feed.xml'); // an object
const { data } = await api.get('/legacy').as('xml'); // XML even if sent as text/plain
```

The format follows Content-Type; `.as()` forces it when the server sends the wrong type.

## Rules

- Malformed XML gives an `HttpError` ("The response body could not be decoded"), not a half-parsed object.
- `fast-xml-parser` must be installed by the app; `all` does not bring it.
- Without the plugin, an XML response comes back as a string.

## Common mistakes

- Forgetting to install `fast-xml-parser`: the import of the plugin fails at build time.
