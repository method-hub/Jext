import type { Extension } from '@Http/Contract/Extension';
import type { Plugin } from '@Http/Contract/Plugin';
import Queue from '@Http/Delivery/Queue';
import Group from '@Http/Delivery/Group';

const extension: Extension = { name: 'queue', share: (next) => new Queue(next), group: Group.run };

/**
 * @summary Holds back the requests of a client; adds the `queue` option of `extend()` and the groups `all()`,
 * `allSettled()`, `any()` and `race()`.
 *
 * @description `limit` is how many requests may wait for their response at once; `rate: { count, per }` how many may
 * start in `per` ms, for an API with a rate limit. The others wait in the order they came; a request whose signal
 * aborts leaves the queue. A request holds its place until its response arrives (the headers), and a response from the
 * cache or shared by dedupe takes no place. Each client created with `extend()` has its own queue.
 *
 * A group sends several requests at once, given as an array or an object, and ends like the method of `Promise` it is
 * named after; once it has its result, the requests still running or waiting are cancelled.
 *
 * @example
 * import { queue } from '@metapraxis/jext-http/queue';
 *
 * const api = http.extend({ use: [queue], queue: { limit: 4, rate: { count: 10, per: 1000 } } });
 * await Promise.all(ids.map((id) => api.get(`/api/users/${id}`))); // 4 at a time, 10 a second at most
 * const { data, error } = await api.all({ user: api.get<User>('/me'), posts: api.get<Post[]>('/posts') }, { limit: 2 });
 */
export const queue: Plugin<'queue'> = extension;
