# HTTP-FMT. Response formats

[Русская версия](../../ru/formats/README.md)

How the body of a response becomes a value, by Content-Type or by the format the caller names.

| Id | Requirement | Level | Status |
| --- | --- | --- | --- |
| [HTTP-FMT-01](HTTP-FMT-01.md) | The format comes from the response | `MUST` | `done` |
| [HTTP-FMT-02](HTTP-FMT-02.md) | What each format gives | `MUST` | `done` |
| [HTTP-FMT-03](HTTP-FMT-03.md) | A response without a body gives `null` | `MUST` | `done` |
| [HTTP-FMT-04](HTTP-FMT-04.md) | Content-Type is trusted | `MUST` | `done` |
| [HTTP-FMT-05](HTTP-FMT-05.md) | `.as()` chooses the format | `MUST` | `done` |
| [HTTP-FMT-06](HTTP-FMT-06.md) | XML is a plugin | `MUST` | `done` |
| [HTTP-FMT-07](HTTP-FMT-07.md) | CSV and TSV are a plugin | `SHOULD` | `done` |
| [HTTP-FMT-08](HTTP-FMT-08.md) | Formats of the application | `SHOULD` | `done` |
| [HTTP-FMT-09](HTTP-FMT-09.md) | JSON is recognised by its whole media type | `MUST` | `done` |
| [HTTP-FMT-10](HTTP-FMT-10.md) | The raw response | `SHOULD` | `done` |
| [HTTP-FMT-11](HTTP-FMT-11.md) | A charset other than UTF-8 is a plugin | `SHOULD` | `done` |
| [HTTP-FMT-12](HTTP-FMT-12.md) | `errorAs` chooses the format of an error body | `SHOULD` | `done` |
