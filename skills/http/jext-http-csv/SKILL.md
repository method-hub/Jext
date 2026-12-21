---
name: jext-http-csv
description: "Decode CSV and TSV responses into string[][] rows with the csv plugin of @metapraxis/jext-http. Use when an endpoint returns text/csv or text/tab-separated-values, or a report export."
---

# jext-http-csv

## When to use

The server sends cSV (`text/csv`) and TSV (`text/tab-separated-values`) as rows of strings: `string[][]`.

## Install

```ts
import { http } from '@metapraxis/jext-http';
import { csv } from '@metapraxis/jext-http/csv';

const api = http.extend({ use: [csv] });
```

## Use

```ts
const { data: rows } = await api.get<string[][]>('/report.csv'); // [['id', 'name'], ['1', 'Alice']]
const { data: forced } = await api.get('/report').as('csv'); // rows even if sent as text/plain
```

The format follows Content-Type; `.as()` forces it when the server sends the wrong type.

## Rules

- Every cell is a string; the header row is the first row. Convert types yourself or with a schema.
- Quoted cells, escaped quotes and newlines inside quotes follow RFC 4180.
- Without the plugin, a CSV response comes back as a string.

## Common mistakes

- Expecting objects keyed by the header: map the rows yourself.
