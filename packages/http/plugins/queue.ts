import type { Extension } from '@Http/Contract/Extension';
import type { Plugin } from '@Http/Contract/Plugin';
import Queue from '@Http/Delivery/Queue';

const extension: Extension = { name: 'queue', share: (next) => new Queue(next) };

/**
 * @summary Holds back the requests of a client; adds the `queue` option of `extend()`.
 *
 * @description `limit` is how many requests may wait for their response at once; `rate: { count, per }` how many may
 * start in `per` ms, for an API with a rate limit. The others wait in the order they came; a request whose signal
 * aborts leaves the queue. A request holds its place until its response arrives (the headers), and a response from the
 * cache or shared by dedupe takes no place. Each client created with `extend()` has its own queue.
 *
 * @example
 * import { queue } from '@metapraxis/jext-http/queue';
 *
 * const api = http.extend({ use: [queue], queue: { limit: 4, rate: { count: 10, per: 1000 } } });
 * await Promise.all(ids.map((id) => api.get(`/api/users/${id}`))); // 4 at a time, 10 a second at most
 */
export const queue: Plugin<'queue'> = extension;
