import type { Extension } from '@Http/Contract/Extension';
import type { Plugin } from '@Http/Contract/Plugin';
import type { Routes } from '@Http/Contract/Mock';
import Mocker from '@Http/Transport/Mocker';

/**
 * @summary Makes a plugin that answers the requests of a client from routes instead of the network, for tests and
 * prototypes.
 *
 * @description A route is `'GET /users/:id'`, or `'/users'` for any method, or `'GET https://api.example.com/me'`
 * with an origin; its answer is a `Response` returned as it is, any other value sent as JSON with status 200, or a
 * function of `{ request, url, params }` that returns one of them. The request goes through the whole client: only
 * `fetch` is replaced, the mock wins over the `fetch` option. A request no route matches gives an `HttpError`
 * `No mock for GET /path`. A client keeps one mock: install it on a client made from `http`.
 *
 * @param routes - The routes and their answers.
 * @returns The plugin, for `http.extend({ use: [plugin] })`.
 *
 * @example
 * import { mock } from '@metapraxis/jext-http/mock';
 *
 * const api = http.extend({ use: [mock({ 'GET /users/:id': ({ params }) => ({ id: Number(params.id) }) })] });
 * const { data } = await api.get<{ id: number }>('/users/7'); // { id: 7 }, nothing sent
 * @see tests/Feature/Http
 */
export function mock(routes: Routes): Plugin<never> {
    const mocker = new Mocker(routes);
    const extension: Extension = { name: 'mock', fetch: (url, init) => mocker.fetch(url, init) };

    return extension;
}
