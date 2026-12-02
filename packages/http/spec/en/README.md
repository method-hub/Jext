# Specification of @metapraxis/jext-http

[Русская версия](../ru/README.md)

What the package must do. Each requirement has an id, a level, a status and the tests or lessons that prove it.

Requirements for every package of the repository: [.github/docs/spec](../../../../.github/docs/spec/en/README.md).

## How to read it

- `MUST`: the package is not done without it. `SHOULD`: expected, and leaving it out needs a reason in the pull request.
- `done`: works today and is proved by the linked tests or lessons. `planned`: agreed, not built yet.
- An id is `HTTP-<AREA>-NN` and never changes or moves to another requirement: a removed requirement keeps its number,
  marked `removed`.
- A change that breaks a `done` requirement is a decision: it needs an ADR, and the requirement changes in the same pull
  request.

## Areas

| | Area | Requirements | done |
| --- | --- | --- | --- |
| [HTTP-REQ](requests.md) | Requests | 8 | 8 |
| [HTTP-RES](results.md) | Results and errors | 5 | 5 |
| [HTTP-FMT](formats.md) | Response formats | 7 | 5 |
| [HTTP-SCH](schema.md) | Validation | 4 | 4 |
| [HTTP-CLI](client.md) | Clients | 6 | 5 |
| [HTTP-REL](reliability.md) | Timeouts, retries, abort, dedupe | 6 | 5 |
| [HTTP-PRG](progress.md) | Progress | 4 | 3 |
| [HTTP-STR](streams.md) | Streams | 8 | 6 |
| [HTTP-NFR](quality.md) | Size, speed, platforms | 6 | 3 |
