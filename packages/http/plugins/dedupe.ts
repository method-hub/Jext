import type { Extension } from '@Http/Contract/Extension';
import type { Plugin } from '@Http/Contract/Plugin';
import Inflight from '@Http/Delivery/Inflight';

const extension: Extension = { name: 'dedupe', share: (next) => new Inflight(next) };

/**
 * @summary Lets identical GET and HEAD requests in flight share one response; adds `.dedupe()` and the `dedupe`
 * option.
 *
 * @description Each client created with `extend()` shares only its own requests.
 *
 * @example
 * import { dedupe } from '@metapraxis/jext-http/dedupe';
 *
 * const api = http.extend({ use: [dedupe], dedupe: true });
 * const [me, again] = await Promise.all([api.get('/api/me'), api.get('/api/me')]); // one request
 */
export const dedupe: Plugin<'dedupe'> = extension;
