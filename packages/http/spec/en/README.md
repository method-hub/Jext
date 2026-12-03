# Specification of @metapraxis/jext-http

[Русская версия](../ru/README.md)

What the package must do. Each requirement has an id, a level, a status and the tests or lessons that prove it.

Requirements for every package of the repository: [.github/docs/spec](../../../../.github/docs/spec/en/README.md).

## How to read it

- Each area is a folder with a `README.md` index; each requirement is a file named by its id
  (`formats/HTTP-FMT-03.md`).
- `MUST`: the package is not done without it. `SHOULD`: expected, and leaving it out needs a reason in the pull request.
- `done`: works today and is proved by the linked tests or lessons. `planned`: agreed, not built yet.
- An id is `HTTP-<AREA>-NN` and never changes or moves to another requirement: a removed requirement keeps its number,
  marked `removed`.
- A change that breaks a `done` requirement is a decision: it needs an ADR, and the requirement changes in the same pull
  request.

## Areas

| Area | | Requirements | done |
| --- | --- | --- | --- |
| [HTTP-REQ](requests/README.md) | Requests | 12 | 12 |
| [HTTP-RES](results/README.md) | Results and errors | 8 | 8 |
| [HTTP-FMT](formats/README.md) | Response formats | 10 | 10 |
| [HTTP-SCH](schema/README.md) | Validation | 5 | 5 |
| [HTTP-CLI](client/README.md) | Clients | 12 | 12 |
| [HTTP-REL](reliability/README.md) | Timeouts, retries, abort, dedupe, cache | 15 | 15 |
| [HTTP-PRG](progress/README.md) | Progress | 4 | 4 |
| [HTTP-STR](streams/README.md) | Streams | 10 | 10 |
| [HTTP-NFR](quality/README.md) | Size, speed, platforms | 6 | 6 |
