---
name: jext-http-sse
description: "Read Server-Sent Events with the sse plugin of @metapraxis/jext-http: http.sse() with for await, POST bodies, headers, reconnects with Last-Event-ID, JSON events. Use for text/event-stream endpoints, LLM streaming APIs, or replacing EventSource."
---

# jext-http-sse

## When to use

The server sends `text/event-stream`: notifications, a feed, the output of a model. Unlike `EventSource`, it can POST
a body and send headers.

## Install

```ts
import { http } from '@metapraxis/jext-http';
import { sse } from '@metapraxis/jext-http/sse';

const api = http.extend({ use: [sse] });
```

## Use

```ts
const chat = api.sse('/chat').method('POST').headers({ Authorization: `Bearer ${token}` }).body({ prompt }).json<Delta>();

for await (const { data, event, id } of chat) {
    render(data.text); // data is a string without .json()
}

for await (const event of api.sse('/feed').reconnect({ retries: 5, delay: 1000 })) console.log(event.data);

const controller = new AbortController();
const feed = api.sse('/feed').signal(controller.signal); // controller.abort() ends the loop
```

Chain: `.method('GET' | 'POST')`, `.headers()`, `.query()`, `.body()`, `.signal()`, `.reconnect(n | { retries,
delay })`, `.json<T>()`. `.headers({ Authorization: undefined })` removes a client header. The same settings work as an options object: `api.sse(url, { reconnect: 3 })`.

## Rules

- Consume with `for await`; leaving the loop closes the connection.
- Errors (an error status, a dropped stream without reconnect, an abort) are thrown from the loop: wrap it in
  `try/catch`. This is the one place jext throws.
- `.reconnect()` reopens only after a dropped connection or a network error, sends `Last-Event-ID`, and honours the
  server's `retry:` field. The normal end of the stream, an error status and an abort are not reconnected.
- A received event resets the reconnect count.
- Events stay UTF-8 even with the charset plugin.
- `.as('sse')` on a normal request reads a finished event stream into an array.
- Without the plugin, `api.sse` is not on the type; in JavaScript it gives an `HttpError` naming the plugin.

## Common mistakes

- Using `const { data, error } = await api.sse(url)`: a stream is iterated, not awaited.
- Expecting `EventSource`-style reconnect after the server ends the stream normally: it is not reconnected.
