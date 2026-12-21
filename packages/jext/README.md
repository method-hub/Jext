# @metapraxis/jext

[Русский](https://github.com/method-hub/Jext/blob/main/packages/jext/RUADME.md)

Jext in one package: everything [`@metapraxis/jext-http`](https://www.npmjs.com/package/@metapraxis/jext-http) exports and `collection` from
[`@metapraxis/jext-collection`](https://www.npmjs.com/package/@metapraxis/jext-collection). The two packages are its dependencies and are installed
with it; install one of them alone if you need only that part.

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

The http plugins come from the same package: `@metapraxis/jext/<name>` is `@metapraxis/jext-http/<name>` (`sse`,
`progress`, `dedupe`, `cache`, `schema`, `same-origin`, `retry`, `hooks`, `auth`, `queue`, `paginate`, `mock`, `xml`,
`csv`, `ndjson`, `html`, `form`, `binary`, `charset`, `decoder`, `all`). An app that imports the xml plugin installs `fast-xml-parser`, an optional peer dependency.

```ts
import { http } from '@metapraxis/jext';
import { csv } from '@metapraxis/jext/csv';

const api = http.extend({ use: [csv] });
const { data: rows } = await api.get<string[][]>('/report.csv');
```

A browser without a bundler loads the UMD build `dist/index.umd.js` with one `<script>` tag (unpkg, jsdelivr). It
contains both packages and every http plugin, `fast-xml-parser` included, and gives the global `Jext`:
`Jext.collection(...)`, `Jext.http.get(...)`, `Jext.http.extend({ use: Jext.all })`.

License: MIT.
