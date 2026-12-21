import type { Extension } from '@Http/Contract/Extension';
import type { Plugin } from '@Http/Contract/Plugin';
import SameOrigin from '@Http/Request/SameOrigin';

const extension: Extension = { name: 'sameOrigin', guard: (base, url) => SameOrigin.guard(base, url) };

/**
 * @summary Keeps the requests of a client on the origin of its `baseUrl`; adds the `sameOrigin` option.
 *
 * @description With `sameOrigin: true`, an absolute URL that leads to another origin gives an `HttpError` with
 * status `0` and is not sent, so the headers of the client never reach another server, even when the URL comes from
 * user input. An absolute URL on the origin of `baseUrl` and every relative URL go as usual. Like `allowAbsoluteUrls`
 * of axios, but a URL on the own origin stays allowed.
 *
 * @example
 * import { sameOrigin } from '@metapraxis/jext-http/same-origin';
 *
 * const api = http.extend({ use: [sameOrigin], baseUrl: 'https://api.example.com', sameOrigin: true });
 * await api.get('/users'); // https://api.example.com/users
 * await api.get('https://evil.example.com/collect'); // HttpError, nothing is sent
 */
export const sameOrigin: Plugin<'sameOrigin'> = extension;
