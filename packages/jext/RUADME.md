# @metapraxis/jext

[English](https://github.com/method-hub/Jext/blob/main/packages/jext/README.md)

Jext одним пакетом: всё, что экспортирует [`@metapraxis/jext-http`](https://www.npmjs.com/package/@metapraxis/jext-http), и `collection` из
[`@metapraxis/jext-collection`](https://www.npmjs.com/package/@metapraxis/jext-collection). Оба пакета — его зависимости и ставятся вместе с ним;
если нужна только одна часть, поставьте её пакет отдельно.

```sh
npm install @metapraxis/jext
```

```ts
import { collection, http } from '@metapraxis/jext';

const { data: user, error } = await http.send<{ id: number; tags: string[] }>('/api/user');

if (error) {
    console.error(error.status, error.data);
}

if (!error) {
    const tags = collection(user.tags).unique().get();
    console.log(tags);
}
```

Плагины http берутся из того же пакета: `@metapraxis/jext/<name>` — это `@metapraxis/jext-http/<name>` (`sse`,
`progress`, `dedupe`, `cache`, `schema`, `same-origin`, `retry`, `hooks`, `auth`, `queue`, `paginate`, `mock`, `xml`,
`csv`, `ndjson`, `html`, `form`, `binary`, `charset`, `decoder`, `all`). Приложение, которое импортирует плагин xml, ставит `fast-xml-parser`, необязательную peer-зависимость.

```ts
import { http } from '@metapraxis/jext';
import { csv } from '@metapraxis/jext/csv';

const api = http.extend({ use: [csv] });
const { data: rows } = await api.get<string[][]>('/report.csv');
```

Браузер без сборщика подключает UMD-сборку `dist/index.umd.js` одним тегом `<script>` (unpkg, jsdelivr). В ней оба
пакета и все плагины http вместе с `fast-xml-parser`, она даёт глобальный `Jext`: `Jext.collection(...)`,
`Jext.http.get(...)`, `Jext.http.extend({ use: Jext.all })`.

Лицензия: MIT.
