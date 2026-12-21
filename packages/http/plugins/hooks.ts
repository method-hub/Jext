import type { Extension } from '@Http/Contract/Extension';
import type { Plugin } from '@Http/Contract/Plugin';
import HookRunner from '@Http/Delivery/HookRunner';

const extension: Extension = {
    name: 'hooks',
    hook: (hooks, request, send) => HookRunner.run(hooks, request, send),
};

/**
 * @summary Runs functions of the client around every request; adds the `hooks` option of `extend()`.
 *
 * @description `beforeRequest` hooks get the request before it is sent and may return a changed one, for example
 * with a fresh token; `afterResponse` hooks get the response before it is decoded and may return another one. They
 * run in order, once per request (not per retry) and once per connection of `http.sse()`; `extend()` adds its hooks
 * after the hooks of the client it extends, and a client reads its hooks once, at its first request. A hook that throws ends the request with an `HttpError`. Without the
 * plugin, `hooks` gives an `HttpError` that names it.
 *
 * @example
 * import { hooks } from '@metapraxis/jext-http/hooks';
 *
 * const api = http.extend({
 *     use: [hooks],
 *     hooks: { beforeRequest: [({ url, init }) => ({ url, init: { ...init, headers: { Authorization: token } } })] },
 * });
 */
export const hooks: Plugin<'hooks'> = extension;
