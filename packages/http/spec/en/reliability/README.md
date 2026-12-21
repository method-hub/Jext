# HTTP-REL. Timeouts, retries, abort, dedupe, cache

[Русская версия](../../ru/reliability/README.md)

What keeps a request from hanging, recovers transient failures and avoids duplicate requests.

| Id | Requirement | Level | Status |
| --- | --- | --- | --- |
| [HTTP-REL-01](HTTP-REL-01.md) | Timeout per attempt | `MUST` | `done` |
| [HTTP-REL-02](HTTP-REL-02.md) | Retries | `MUST` | `done` |
| [HTTP-REL-03](HTTP-REL-03.md) | What is never repeated | `MUST` | `done` |
| [HTTP-REL-04](HTTP-REL-04.md) | Abort | `MUST` | `done` |
| [HTTP-REL-05](HTTP-REL-05.md) | Dedupe | `MUST` | `done` |
| [HTTP-REL-06](HTTP-REL-06.md) | Dedupe is a plugin | `SHOULD` | `done` |
| [HTTP-REL-07](HTTP-REL-07.md) | Cache of GET responses | `SHOULD` | `done` |
| [HTTP-REL-08](HTTP-REL-08.md) | A request that changes data drops the cache | `SHOULD` | `done` |
| [HTTP-REL-09](HTTP-REL-09.md) | Requests with other credentials never share a response | `MUST` | `done` |
| [HTTP-REL-10](HTTP-REL-10.md) | Clearing the cache on sign-in and sign-out | `SHOULD` | `done` |
| [HTTP-REL-11](HTTP-REL-11.md) | An abort works on every path | `MUST` | `done` |
| [HTTP-REL-12](HTTP-REL-12.md) | A change drops the cache however it is sent | `SHOULD` | `done` |
| [HTTP-REL-13](HTTP-REL-13.md) | The first caller gets the real response | `SHOULD` | `done` |
| [HTTP-REL-14](HTTP-REL-14.md) | Retries are a plugin | `SHOULD` | `done` |
| [HTTP-REL-15](HTTP-REL-15.md) | A limit of requests in flight and of their rate | `SHOULD` | `done` |
