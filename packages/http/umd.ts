/**
 * The entry of the UMD file (`dist/index.umd.js`) for a `<script>` tag: the core and every plugin, because a page
 * without a bundler cannot import a subpath. `JextHttp.http.extend({ use: JextHttp.all })` gives the full client.
 */
export * from './index';
export { sse } from './plugins/sse';
export { progress } from './plugins/progress';
export { dedupe } from './plugins/dedupe';
export { cache } from './plugins/cache';
export { schema } from './plugins/schema';
export { sameOrigin } from './plugins/same-origin';
export { retry } from './plugins/retry';
export { hooks } from './plugins/hooks';
export { auth } from './plugins/auth';
export { queue } from './plugins/queue';
export { paginate } from './plugins/paginate';
export { mock } from './plugins/mock';
export { xml } from './plugins/xml';
export { csv } from './plugins/csv';
export { ndjson } from './plugins/ndjson';
export { html } from './plugins/html';
export { form } from './plugins/form';
export { binary } from './plugins/binary';
export { charset } from './plugins/charset';
export { all } from './plugins/all';
export { decoder } from './plugins/decoder';
