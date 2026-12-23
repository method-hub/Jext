import type {
    GroupData,
    GroupError,
    GroupItem,
    GroupOptions,
    GroupResults,
    Outcome,
    Requests,
    Settled,
} from '@Http/Contract/Group';
import type { BodyRequest, HttpRequest } from '@Http/Contract/HttpRequest';
import type { BodyRequestOptions, RequestOptions } from '@Http/Contract/RequestOptions';
import type { ClientOptions } from '@Http/Contract/ClientOptions';
import type { Core, Feature } from '@Http/Contract/Feature';
import type { Installs, Plugin } from '@Http/Contract/Plugin';
import type { Result } from '@Http/Contract/Result';
import type { SendOptions } from '@Http/Contract/SendOptions';
import type { NdjsonOptions, StreamOptions } from '@Http/Contract/StreamOptions';
import type { NdjsonRequest, StreamRequest } from '@Http/Contract/StreamRequest';

/**
 * @summary The settings of `extend()`: the shared settings and the plugins to install.
 *
 * @template F - The features of the new client.
 * @template P - The plugins to install.
 */
export type ExtendOptions<F extends Feature, P extends readonly Plugin[]> = ClientOptions<F> & {
    /** The plugins to install: `[sse, progress]`, or `all`. */
    use?: P;
};

/**
 * @summary An HTTP client: the methods of every client, whatever plugins it has.
 *
 * @description Nothing is thrown: every outcome is returned as `{ data, error }`. `get`, `post` and the other
 * method helpers return a request object that is sent when awaited. `extend()` returns a new client with shared
 * settings (`baseUrl`, `headers`, `timeout`, `retry`, `hooks`) and installs plugins.
 *
 * @template F - The features of the client: the formats of `.as()` and the plugins installed.
 *
 * @example
 * import { http } from '@metapraxis/jext-http';
 *
 * const { data: users, error } = await http.get<User[]>('/api/users');
 * if (error) console.log(error.status, error.data);
 */
export interface Client<F extends Feature = Core> {
    /**
     * @summary Returns a new client whose requests share these settings; this client does not change.
     *
     * @description `headers` are merged with the headers of this client, a header set again replaces the old value.
     * `hooks` run after the hooks of this client. `baseUrl`, `timeout`, `retry`, `dedupe` and `cache` replace the
     * values of this client. The new client uses the same decoders and does not share requests in flight or stored
     * responses with this one.
     * `use` installs plugins: the new client gets their methods and formats, in its type too.
     *
     * @param options - The settings to add and the plugins to install.
     * @returns A new client.
     *
     * @example
     * const api = http.extend({ baseUrl: 'https://api.example.com/v2', headers: { Authorization: 'Bearer …' } });
     * const { data } = await api.get<User[]>('/users'); // GET https://api.example.com/v2/users
     * const files = http.extend({ use: [progress, csv] }); // .onUploadProgress() and .as('csv')
     * @see tests/Unit/Http
     * @see tests/Integration/Http
     * @see tests/Feature/Http
     */
    extend<P extends readonly Plugin[] = []>(
        options: ExtendOptions<F | Installs<P[number]>, P>
    ): Http<F | Installs<P[number]>>;

    /**
     * @summary Prepares a GET request; it is sent when awaited.
     *
     * @param url - The resource URL; relative URLs get the `baseUrl` of the client.
     * @param options - The same settings as the chain methods.
     * @returns A request that is sent when awaited.
     *
     * @example
     * const { data: users } = await http.get<User[]>('/api/users').query({ page: 2 });
     * @see tests/Unit/Http
     * @see tests/Integration/Http
     * @see tests/Feature/Http
     */
    get<T, E = unknown>(url: string | URL, options?: RequestOptions<F>): HttpRequest<T, E, F>;

    /**
     * @summary Prepares a HEAD request; it is sent when awaited.
     *
     * @param url - The resource URL; relative URLs get the `baseUrl` of the client.
     * @param options - The same settings as the chain methods.
     * @returns A request that is sent when awaited; its data is `null`.
     *
     * @example
     * const { error } = await http.head('/files/report.pdf'); // error.status is 404 when the file is missing
     */
    head<T = null, E = unknown>(url: string | URL, options?: RequestOptions<F>): HttpRequest<T, E, F>;

    /**
     * @summary Prepares a DELETE request with an optional body; it is sent when awaited.
     *
     * @param url - The resource URL; relative URLs get the `baseUrl` of the client.
     * @param options - The same settings as the chain methods, `body` included.
     * @returns A request with a body that is sent when awaited.
     *
     * @example
     * await http.delete('/api/users/1').body({ password: 'secret' });
     * @see tests/Unit/Http
     * @see tests/Integration/Http
     * @see tests/Feature/Http
     */
    delete<T, E = unknown>(url: string | URL, options?: BodyRequestOptions<F>): BodyRequest<T, E, F>;

    /**
     * @summary Prepares a POST request with an optional body; it is sent when awaited.
     *
     * @param url - The resource URL; relative URLs get the `baseUrl` of the client.
     * @param options - The same settings as the chain methods, `body` included.
     * @returns A request with a body that is sent when awaited.
     *
     * @example
     * const { data: user } = await http.post<User>('/api/users').body({ name: 'Alice' });
     * @see tests/Unit/Http
     * @see tests/Integration/Http
     * @see tests/Feature/Http
     * @see tests/Browser/Http
     */
    post<T, E = unknown>(url: string | URL, options?: BodyRequestOptions<F>): BodyRequest<T, E, F>;

    /**
     * @summary Prepares a PUT request with an optional body; it is sent when awaited.
     *
     * @param url - The resource URL; relative URLs get the `baseUrl` of the client.
     * @param options - The same settings as the chain methods, `body` included.
     * @returns A request with a body that is sent when awaited.
     *
     * @example
     * await http.put<User>('/api/users/1').body({ name: 'Alice', role: 'admin' });
     * @see tests/Integration/Http
     */
    put<T, E = unknown>(url: string | URL, options?: BodyRequestOptions<F>): BodyRequest<T, E, F>;

    /**
     * @summary Prepares a PATCH request with an optional body; it is sent when awaited.
     *
     * @param url - The resource URL; relative URLs get the `baseUrl` of the client.
     * @param options - The same settings as the chain methods, `body` included.
     * @returns A request with a body that is sent when awaited.
     *
     * @example
     * await http.patch<User>('/api/users/1').body({ role: 'admin' });
     * @see tests/Integration/Http
     * @see tests/Feature/Http
     */
    patch<T, E = unknown>(url: string | URL, options?: BodyRequestOptions<F>): BodyRequest<T, E, F>;

    /**
     * @summary Executes the request and passes the Response to the parser chain.
     *
     * @description A 2xx response gives `{ data, error: null }`. An error status, a request without a response
     * and a body that cannot be decoded give `{ data: null, error }` with an `HttpError`;
     * for an error status its body is decoded by the same chain into `error.data`.
     *
     * `decoding.format` replaces Content-Type detection for a 2xx body, `decoding.schema` validates the decoded data
     * and turns a mismatch into a `ValidationError`.
     *
     * `options.onUploadProgress` and `options.onDownloadProgress` hear the progress of the bodies.
     * `options.timeout` limits each attempt and `options.retry` repeats failed ones; both fall back to the settings
     * given to `extend()`, as do `baseUrl` (for a relative string URL) and `headers` (under the headers of `init`).
     *
     * @param url - The resource URL, or a `Request` (sent as it is, without `baseUrl` and the client headers).
     * @param init - Method, headers, body and the other settings of `fetch`.
     * @param options - A format, a schema, a timeout, retries, dedupe and progress listeners.
     * @returns The decoded data or the error.
     *
     * @example
     * const { data, error } = await http.send<User>('/api/users/1');
     * const { data: text } = await http.send<string>('/notes.txt', {}, { format: 'text', timeout: 5000 });
     * @see tests/Unit/Http
     * @see tests/Integration/Http
     */
    send<T, E = unknown>(
        url: string | URL | Request,
        init?: RequestInit,
        options?: SendOptions<F>
    ): Promise<Result<T, E>>;
}

/**
 * @summary The method the sse plugin adds to a client.
 *
 * @example
 * for await (const { data } of http.extend({ use: [sse] }).sse('/api/news')) feed.prepend(data);
 */
export interface Streaming {
    /**
     * @summary Prepares a stream of server events (`text/event-stream`); `for await` opens it.
     *
     * @description The stream goes through `fetch`, so it can be a POST with a body and carry any header. `data`
     * is a string; `.json<T>()` parses it. `baseUrl`, `headers` and `hooks` of the client apply, `timeout`, `retry`
     * and `dedupe` do not. The method exists once the sse plugin is installed.
     *
     * @param url - The URL of the stream.
     * @param options - The same settings as the chain methods of the stream.
     * @returns A stream that opens a connection on `for await`.
     *
     * @example
     * const live = http.extend({ use: [sse] });
     * for await (const { data } of live.sse('/api/news').reconnect()) feed.prepend(data);
     * @see tests/Unit/Http
     * @see tests/Integration/Http
     * @see tests/Feature/Http
     */
    sse(url: string | URL, options?: StreamOptions): StreamRequest;
}

/**
 * @summary The method the ndjson plugin adds to a client.
 *
 * @example
 * for await (const log of http.extend({ use: [ndjson] }).ndjson<Log>('/api/logs')) table.add(log);
 */
export interface Feeding {
    /**
     * @summary Prepares a stream of NDJSON values: every line of the response, parsed as JSON, as soon as it arrives;
     * `for await` opens it.
     *
     * @description For a long export, a log tail or the output of a model that the server writes line by line. The
     * stream goes through `fetch`, so it can be a POST with a body and carry any header. `baseUrl`, `headers` and
     * `hooks` of the client apply, `timeout`, `retry` and `dedupe` do not, and a dropped connection is not opened
     * again. To read the whole response as one array, use `.as('ndjson')` on a request. The method exists once the
     * ndjson plugin is installed.
     *
     * @template T - The type of one line.
     * @param url - The URL of the stream.
     * @param options - The same settings as the chain methods of the stream.
     * @returns A stream that opens a connection on `for await`.
     *
     * @example
     * const api = http.extend({ use: [ndjson] });
     * for await (const row of api.ndjson<Row>('/api/export').body({ from: '2026-01-01' })) rows.push(row);
     * @see tests/Unit/Http
     * @see tests/Feature/Http
     */
    ndjson<T = unknown>(url: string | URL, options?: NdjsonOptions): NdjsonRequest<T>;
}

/**
 * @summary The method the cache plugin adds to a client.
 *
 * @example
 * const api = http.extend({ use: [cache], cache: { ttl: 60_000 } });
 * api.clearCache(); // after the user signs out
 */
export interface Caching {
    /**
     * @summary Forgets every response the client keeps and every request it shares in flight, so the next request
     * goes to the server.
     *
     * @description The cache key holds the method, the URL, the headers and `credentials`, `mode`, `cache` and
     * `redirect`, but not the cookies: in a browser, call it when the user signs in or out. On a server, create a
     * client with the cache for each incoming request instead of sharing one between users. A request in flight
     * still answers its caller, but its response is not stored. The method exists once the cache plugin is installed.
     *
     * @example
     * const api = http.extend({ use: [cache], cache: { ttl: 60_000 } });
     * await signOut();
     * api.clearCache(); // the next api.get() asks the server
     * @see tests/Unit/Delivery/Store
     * @see tests/Feature/Http
     */
    clearCache(): void;
}

/**
 * @summary The methods the queue plugin adds to a client: a group of requests sent at once and ended like the methods
 * of `Promise`.
 *
 * @description The requests come as an array (the results as a tuple) or as an object (the results under its keys).
 * Once the group has its result, the requests still running or waiting are cancelled; use `allSettled()` to wait for
 * every one. `limit` and `rate` hold back the requests of this group, `signal` and `timeout` cancel the whole group,
 * `onProgress(done, total)` is called each time a request ends. Nothing is thrown.
 *
 * @example
 * const api = http.extend({ use: [queue] });
 * const { data, error } = await api.all({ user: api.get<User>('/me'), posts: api.get<Post[]>('/posts') });
 */
export interface Grouping {
    /**
     * @summary Sends the requests and gives the data of all of them, or the first error; an error cancels the rest.
     *
     * @template G - The requests.
     * @param requests - The requests, as an array or an object.
     * @param options - `limit`, `rate`, `signal`, `timeout` and `onProgress` of the group.
     * @returns `{ data, error: null }` with the data as a tuple or under the keys, or `{ data: null, error }`.
     *
     * @example
     * const { data, error } = await api.all([api.get<User>('/users/1'), api.get<User>('/users/2')], { limit: 2 });
     * if (!error) console.log(data[0].name, data[1].name);
     * @see tests/Unit/Delivery/Group
     * @see tests/Feature/Http
     */
    all<const G extends Requests>(requests: G, options?: GroupOptions): Promise<Outcome<GroupData<G>, GroupError<G>>>;

    /**
     * @summary Sends the requests and gives the result of each one when every one has ended; nothing is cancelled
     * unless the `signal` or the `timeout` of the group ends it.
     *
     * @template G - The requests.
     * @param requests - The requests, as an array or an object.
     * @param options - `limit`, `rate`, `signal`, `timeout` and `onProgress` of the group.
     * @returns The `{ data, error }` of each request, as a tuple or under the keys.
     *
     * @example
     * const results = await api.allSettled(ids.map((id) => api.get<User>(`/users/${id}`)), { limit: 4 });
     * const found = results.filter((result) => !result.error).length;
     * @see tests/Unit/Delivery/Group
     * @see tests/Feature/Http
     */
    allSettled<const G extends Requests>(requests: G, options?: GroupOptions): Promise<GroupResults<G>>;

    /**
     * @summary Sends the requests and gives the first success; it cancels the rest.
     *
     * @description When every request fails, the error is an `HttpError` with status `0` whose `cause` lists the errors.
     *
     * @template G - The requests.
     * @param requests - The requests, as an array or an object.
     * @param options - `limit`, `rate`, `signal`, `timeout` and `onProgress` of the group.
     * @returns The result of the first request that succeeded.
     *
     * @example
     * const { data } = await api.any([api.get<Config>('https://eu.example.com/config'), api.get<Config>('https://us.example.com/config')]);
     * @see tests/Unit/Delivery/Group
     * @see tests/Feature/Http
     */
    any<const G extends Requests>(requests: G, options?: GroupOptions): Promise<Settled<GroupItem<G>>>;

    /**
     * @summary Sends the requests and gives the first one to end, a success or an error; it cancels the rest.
     *
     * @template G - The requests.
     * @param requests - The requests, as an array or an object.
     * @param options - `limit`, `rate`, `signal`, `timeout` and `onProgress` of the group.
     * @returns The result of the first request that ended.
     *
     * @example
     * const { data, error } = await api.race([api.get<Quote>('/quote/a'), api.get<Quote>('/quote/b')]);
     * @see tests/Unit/Delivery/Group
     * @see tests/Feature/Http
     */
    race<const G extends Requests>(requests: G, options?: GroupOptions): Promise<Settled<GroupItem<G>>>;
}

/**
 * @summary An HTTP client with the methods of its plugins: `http` is `Http`, the core without plugins.
 *
 * @template F - The features of the client: the formats of `.as()` and the plugins installed.
 *
 * @example
 * const api: Http<'json' | 'text' | 'sse'> = http.extend({ use: [sse] });
 */
export type Http<F extends Feature = Core> = Client<F> &
    ('sse' extends F ? Streaming : unknown) &
    ('ndjson' extends F ? Feeding : unknown) &
    ('cache' extends F ? Caching : unknown) &
    ('queue' extends F ? Grouping : unknown);
