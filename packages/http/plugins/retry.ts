import type { Extension } from '@Http/Contract/Extension';
import type { Plugin } from '@Http/Contract/Plugin';
import Retrying from '@Http/Delivery/Retrying';

const extension: Extension = {
    name: 'retry',
    retry: (request, retry, transport) => Retrying.send(request, retry, transport),
};

/**
 * @summary Repeats failed requests; adds `.retry()` and the `retry` option.
 *
 * @description A network error or a 408, 429, 500, 502, 503 or 504 response is repeated for GET, HEAD, PUT, DELETE and
 * OPTIONS, waiting 300 ms doubled each time or as long as `Retry-After` says. Each attempt gets the full timeout
 * again. A timeout, an abort of the caller and a request with a `ReadableStream` body are never repeated. Without the
 * plugin, `.retry()` gives an `HttpError` that names it. Apps whose data layer already repeats requests (TanStack
 * Query, SWR) do not need it.
 *
 * @example
 * import { retry } from '@metapraxis/jext-http/retry';
 *
 * const api = http.extend({ use: [retry], retry: 2 });
 * await api.get('/users'); // a 503 is repeated twice: after 300 ms and 600 ms
 * await api.get('/users').retry({ limit: 3, statuses: [503], delay: 1000 });
 */
export const retry: Plugin<'retry'> = extension;
