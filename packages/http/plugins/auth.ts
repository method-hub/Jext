import type { Extension } from '@Http/Contract/Extension';
import type { Plugin } from '@Http/Contract/Plugin';
import Authorizer from '@Http/Delivery/Authorizer';

const extension: Extension = {
    name: 'auth',
    authorize: (auth, request, send) => Authorizer.send(auth, request, send),
};

/**
 * @summary Signs every request with a token and renews it once on a `401`; adds the `auth` option of `extend()`.
 *
 * @description `token()` is asked before each request and sent as `Authorization: Bearer <token>` (`scheme` changes
 * the word). On a `401` response `refresh()` renews the token and the request is sent again, once: requests that get a
 * `401` at the same time wait for one `refresh()` together. A `refresh()` that fails gives an `HttpError` with status
 * `401` and the error as `cause`. A request with its own `Authorization` header is left as it is. It works without the
 * hooks plugin; with it, the hooks see the signed request. Without the plugin, `auth` gives an `HttpError` that
 * names it.
 *
 * @example
 * import { auth } from '@metapraxis/jext-http/auth';
 *
 * const api = http.extend({
 *     use: [auth],
 *     auth: { token: () => session.token, refresh: async () => (session.token = await renew(session)) },
 * });
 * const { data } = await api.get<User>('/api/me'); // a 401 renews the token once and asks again
 */
export const auth: Plugin<'auth'> = extension;
