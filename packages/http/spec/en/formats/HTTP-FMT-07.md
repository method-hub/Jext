# HTTP-FMT-07. CSV and TSV are a plugin

[Русская версия](../../ru/formats/HTTP-FMT-07.md)

`SHOULD` · `done`

CSV and TSV are decoded by the plugin `@metapraxis/jext-http/csv`; without it they are text.

Proved by:

- [Feature: Http.csv](../../../tests/Feature/Http/Http.csv.test.ts)
- [Feature: Http.tsv](../../../tests/Feature/Http/Http.tsv.test.ts)
- [Feature: Http.core.text](../../../tests/Feature/Http/Http.core.text.test.ts)
- lesson [30.format.csv](../../../examples/30.format.csv/en.md)
