# Specification of @metapraxis/jext-storage

[Русская версия](../ru/README.md)

What the package must do. Each requirement has an id, a level, a status and, once it is built, the tests that prove it.
The package is a proposal: every requirement is `planned` and turns `done` in the pull request that builds it.

Requirements for every package of the repository: [.github/docs/spec](../../../../.github/docs/spec/en/README.md).

## How to read it

- Each area is a folder with a `README.md` index; each requirement is a file named by its id
  (`values/STORAGE-VAL-02.md`).
- `MUST`: the package is not done without it. `SHOULD`: expected, and leaving it out needs a reason in the pull request.
- `done`: works today and is proved by the linked tests. `planned`: agreed, not built yet.
- An id is `STORAGE-<AREA>-NN` and never changes or moves to another requirement: a removed requirement keeps its
  number, marked `removed`.
- A change that breaks a `done` requirement is a decision: it needs an ADR, and the requirement changes in the same pull
  request.

## Areas

| Area | | Requirements | done |
| --- | --- | --- | --- |
| [STORAGE-ACC](access/README.md) | Access to the areas | 4 | 0 |
| [STORAGE-VAL](values/README.md) | Values and errors | 7 | 0 |
| [STORAGE-KEY](keys/README.md) | Keys and namespaces | 4 | 0 |
| [STORAGE-EVT](changes/README.md) | Changes | 4 | 0 |
| [STORAGE-PLG](plugins/README.md) | Plugins | 9 | 0 |
| [STORAGE-NFR](quality/README.md) | Size, speed, platforms | 5 | 0 |
