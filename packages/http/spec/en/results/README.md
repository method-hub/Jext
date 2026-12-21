# HTTP-RES. Results and errors

[Русская версия](../../ru/results/README.md)

What a request resolves with. Nothing is thrown: every outcome is a value, unless `.unwrap()` asks for a throw.

| Id | Requirement | Level | Status |
| --- | --- | --- | --- |
| [HTTP-RES-01](HTTP-RES-01.md) | A request never rejects | `MUST` | `done` |
| [HTTP-RES-02](HTTP-RES-02.md) | An error status gives `HttpError` | `MUST` | `done` |
| [HTTP-RES-03](HTTP-RES-03.md) | No response gives status 0 | `MUST` | `done` |
| [HTTP-RES-04](HTTP-RES-04.md) | An undecodable 2xx body is an error | `MUST` | `done` |
| [HTTP-RES-05](HTTP-RES-05.md) | Error classes | `MUST` | `done` |
| [HTTP-RES-06](HTTP-RES-06.md) | A successful result carries the response | `MUST` | `done` |
| [HTTP-RES-07](HTTP-RES-07.md) | `unwrap()` throws on request | `SHOULD` | `done` |
| [HTTP-RES-08](HTTP-RES-08.md) | An error turns into JSON | `SHOULD` | `done` |
