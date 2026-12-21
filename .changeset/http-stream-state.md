---
'@metapraxis/jext-http': patch
---

Server-Sent Events follow the WHATWG format: an `id:` or `retry:` in a block without `data:` takes effect, an empty `id:` clears `Last-Event-ID`, the events of a new connection keep the last id, and only `text/event-stream` (not `text/event-streaming`) is an event stream; a `for await` over events or NDJSON values that stops early closes the connection, also for an event stream read through `get()`.
