import type { Extension } from '@Http/Contract/Extension';
import type { Plugin } from '@Http/Contract/Plugin';
import Store from '@Http/Delivery/Store';

const extension: Extension = { name: 'cache', share: (next) => new Store(next) };

/**
 * @summary Keeps the responses of GET requests in memory; adds `.cache()` and the `cache` option.
 *
 * @description `cache: { ttl, stale, limit }` on the client or on a request: a response is returned from memory
 * for `ttl` ms, for `stale` more ms at once while a request refreshes it, and after that the request asks the
 * server with `If-None-Match` and `If-Modified-Since`, so a `304` returns the stored body. A POST, PUT, PATCH or
 * DELETE that succeeds drops the stored responses of its path. Each client created with `extend()` keeps its own
 * responses.
 *
 * @example
 * import { cache } from '@metapraxis/jext-http/cache';
 *
 * const api = http.extend({ use: [cache], cache: { ttl: 60_000 } });
 * await api.get('/api/users'); // from the server
 * await api.get('/api/users'); // from memory for a minute
 * await api.get('/api/users').cache(false); // from the server
 */
export const cache: Plugin<'cache'> = extension;
