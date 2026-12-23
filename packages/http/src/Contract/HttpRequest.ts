import type { Cache } from '@Http/Contract/Cache';
import type { Result } from '@Http/Contract/Result';
import type { Query } from '@Http/Contract/Query';
import type { Payload } from '@Http/Contract/Payload';
import type { Feature } from '@Http/Contract/Feature';
import type { FormatData, FormatName } from '@Http/Contract/Format';
import type { InferOutput, StandardSchema } from '@Http/Contract/StandardSchema';
import type { Retry } from '@Http/Contract/RetryOptions';
import type { ProgressListener } from '@Http/Contract/Progress';
import type { FetchInit } from '@Http/Contract/FetchInit';
import type { Pagination } from '@Http/Contract/Pagination';
import type { HeadersInput } from '@Http/Contract/HeadersInput';

/**
 * @summary A request that is sent when it is awaited; every method returns a new request.
 *
 * @description Nothing is sent until the request is awaited, and awaiting it again does not send it again. A chain
 * method leaves the request it was called on as it was, so a prepared request can be reused. The methods of a plugin
 * (`.retry()`, `.dedupe()`, `.onDownloadProgress()`, `.onUploadProgress()`) exist only on a client that installed it.
 *
 * @template T - The type of the decoded body of a successful response.
 * @template E - The type of the decoded body of an error response.
 * @template F - The features of the client: the formats of `.as()` and the plugins installed.
 * @template B - Whether the request has a body: `post`, `put` and `patch`.
 *
 * @example
 * const { data, error } = await http.get<User[]>('/api/users').query({ page: 2 }).timeout(5000);
 */
export interface RequestBase<T, E, F extends Feature, B extends boolean> extends PromiseLike<Result<T, E>> {
    /**
     * @summary Adds headers; a header set again replaces the earlier value, `undefined` removes it.
     *
     * @description A header removed with `undefined` is not sent, even when the client sets it for every request.
     *
     * @param headers - The headers to add, in any form `new Headers()` accepts, or an object with `undefined` values.
     * @returns A new request with the headers.
     *
     * @example
     * await http.get('/api/me').headers({ Authorization: `Bearer ${token}` });
     * await api.get('/public/stats').headers({ Authorization: undefined }); // without the token of the client
     * @see tests/Unit/Request/FluentRequest
     */
    headers(headers: HeadersInput): Chained<T, E, F, B>;

    /**
     * @summary Adds query parameters; a key set again replaces the earlier value.
     *
     * @description An array value repeats the key (`tags=a&tags=b`); `null` and `undefined` are left out.
     *
     * @param query - The parameters to add.
     * @returns A new request with the parameters.
     *
     * @example
     * await http.get('/api/users').query({ page: 2, tags: ['a', 'b'] }); // /api/users?page=2&tags=a&tags=b
     * @see tests/Unit/Request/FluentRequest
     */
    query(query: Query): Chained<T, E, F, B>;

    /**
     * @summary Sets the `AbortSignal` that cancels the request, its retries and their waits.
     *
     * @param signal - The signal; once it aborts, the request ends with an `HttpError` with status `0`.
     * @returns A new request with the signal.
     *
     * @example
     * const controller = new AbortController();
     * const pending = http.get('/api/search').query({ q }).signal(controller.signal);
     * controller.abort();
     * @see tests/Unit/Request/FluentRequest
     */
    signal(signal: AbortSignal): Chained<T, E, F, B>;

    /**
     * @summary Lets the request outlive the page, e.g. analytics sent on `pagehide`.
     *
     * @param enabled - `false` turns it off again. Default: `true`.
     * @returns A new request with the setting.
     *
     * @example
     * addEventListener('pagehide', () => void http.post('/api/stats').body(stats).keepalive());
     * @see tests/Unit/Request/FluentRequest
     */
    keepalive(enabled?: boolean): Chained<T, E, F, B>;

    /**
     * @summary Sets options of `fetch` for this request: `credentials`, `cache`, `mode`, `redirect` and the rest of
     * `RequestInit`.
     *
     * @description They go over the `init` of the client, field by field. The method, the body, the headers, the
     * signal and `keepalive` have methods of their own.
     * @param init - The options of `fetch`.
     * @returns A new request with the options.
     *
     * @example
     * await http.get('https://api.example.com/me').init({ credentials: 'include' });
     * @see tests/Unit/Request/FluentRequest
     */
    init(init: FetchInit): Chained<T, E, F, B>;

    /**
     * @summary Limits the time one attempt may take; the request then ends with an `HttpError` with status `0`.
     *
     * @description Each attempt gets the full time again when `.retry()` repeats it. `0` turns off the timeout set
     * by `http.extend()`.
     *
     * @param ms - The time in milliseconds.
     * @returns A new request with the timeout.
     *
     * @example
     * const { error } = await http.get('/api/report').timeout(5000); // error.status is 0 after 5 s
     * @see tests/Unit/Request/FluentRequest
     */
    timeout(ms: number): Chained<T, E, F, B>;

    /**
     * @summary Decodes a 2xx body as `format` instead of detecting it from Content-Type.
     *
     * @description The data type follows the format (`'csv'` gives `string[][]`); `json`, `ndjson` and `xml` keep
     * the type given to the request. An error body is still detected from Content-Type: `.errorAs()` sets its
     * format. The core reads `json` and `text`, `'response'` gives the `Response` itself with its body not read; a
     * plugin adds each other format, and only installed formats type-check.
     *
     * @param format - The name of the format: `'json'`, `'csv'`, `'blob'` and so on.
     * @returns A new request whose data has the type of the format.
     *
     * @example
     * const { data: rows } = await http.extend({ use: [csv] }).get('/report').as('csv'); // string[][]
     * @see tests/Unit/Request/FluentRequest
     */
    as<K extends FormatName<F>>(format: K): Chained<FormatData<F, K, T>, E, F, B>;

    /**
     * @summary Decodes the body of an error response as `format` instead of detecting it from Content-Type.
     *
     * @description For a server that sends JSON errors as `text/plain`. The type of `error.data` follows the format;
     * `json`, `ndjson` and `xml` keep the error type given to the request. A body the format cannot read gives
     * `error.data: null`. It wins over the `errorAs` of the client and does not change `data`.
     *
     * @param format - The name of the format: `'json'`, `'text'` and so on, as in `.as()`.
     * @returns A new request whose `error.data` has the type of the format.
     *
     * @example
     * const { error } = await http.get<User, Problem>('/api/users/1').errorAs('json'); // error.data: Problem | null
     * @see tests/Unit/Request/FluentRequest
     */
    errorAs<K extends FormatName<F>>(format: K): Chained<T, FormatData<F, K, E>, F, B>;

    /**
     * @summary Sends the request and gives the data alone; an error is thrown instead of returned.
     *
     * @description For code that lets errors fly to one handler (a route loader, a query library such as TanStack
     * Query); everywhere else `await request` with `{ data, error }` keeps the error in sight.
     *
     * @returns The decoded body of a successful response.
     * @throws {HttpError} The error `await request` would return in `error`: an error status, no response, an
     * undecodable body, a failed schema (`ValidationError`).
     *
     * @example
     * const user = await http.get<User>('/api/users/1').unwrap(); // throws HttpError on 404
     * @see tests/Unit/Request/FluentRequest
     */
    unwrap(): Promise<T>;
}

/**
 * @summary The method the schema plugin adds to a request.
 *
 * @description It has no type of the decoded body: the schema gives the request a new one.
 *
 * @template E - The type of the decoded body of an error response.
 * @template F - The features of the client: the formats of `.as()` and the plugins installed.
 * @template B - Whether the request has a body: `post`, `put` and `patch`.
 *
 * @example
 * await http.extend({ use: [schema] }).get('/api/users/1').schema(User);
 */
export interface RequestSchema<E, F extends Feature, B extends boolean> {
    /**
     * @summary Validates the decoded data with a Standard Schema; the data type is the schema's output.
     *
     * @description A mismatch resolves with a `ValidationError` that lists the issues. Works with any library
     * that implements Standard Schema v1 (Zod, Valibot, ArkType…), without depending on one.
     *
     * @param schema - The schema.
     * @returns A new request whose data has the output type of the schema.
     *
     * @example
     * const { data: user, error } = await api.get('/api/users/1').schema(User); // error.issues on a mismatch
     * @see tests/Unit/Request/FluentRequest
     */
    schema<S extends StandardSchema>(schema: S): Chained<InferOutput<S>, E, F, B>;
}

/**
 * @summary The method the retry plugin adds to a request.
 *
 * @template T - The type of the decoded body of a successful response.
 * @template E - The type of the decoded body of an error response.
 * @template F - The features of the client: the formats of `.as()` and the plugins installed.
 * @template B - Whether the request has a body: `post`, `put` and `patch`.
 *
 * @example
 * await http.extend({ use: [retry] }).get('/api/users').retry(2);
 */
export interface RequestRetry<T, E, F extends Feature, B extends boolean> {
    /**
     * @summary Repeats the request on a network error or a 408, 429, 500, 502, 503, 504 response.
     *
     * @description Only GET, HEAD, PUT, DELETE and OPTIONS are repeated by default, with a wait of 300 ms doubled
     * each time, or as long as `Retry-After` says. A number is the count of repeats; an object also sets the
     * methods, statuses and the first wait. `0` turns off the retries set by `http.extend()`.
     *
     * @param retry - The number of repeats or the full options.
     * @returns A new request with the retries.
     *
     * @example
     * const api = http.extend({ use: [retry] });
     * await api.get('/api/users').retry(2);
     * await api.get('/api/users').retry({ limit: 3, statuses: [503], delay: 1000 });
     * @see tests/Unit/Request/FluentRequest
     */
    retry(retry: Retry): Chained<T, E, F, B>;
}

/**
 * @summary The method the dedupe plugin adds to a request.
 *
 * @template T - The type of the decoded body of a successful response.
 * @template E - The type of the decoded body of an error response.
 * @template F - The features of the client: the formats of `.as()` and the plugins installed.
 * @template B - Whether the request has a body: `post`, `put` and `patch`.
 *
 * @example
 * await http.extend({ use: [dedupe] }).get('/api/me').dedupe();
 */
export interface RequestDedupe<T, E, F extends Feature, B extends boolean> {
    /**
     * @summary Lets an identical GET or HEAD request that is already in flight answer this one too.
     *
     * @description Requests are identical when the method, the URL, the headers, `credentials`, `mode`, `cache`,
     * `redirect`, `timeout` and `retry` are: a request with other settings is sent on its own. Each caller gets its own
     * copy of the response. A caller's signal stops only its own wait; the shared request is aborted when every
     * caller has stopped. `false` turns off the dedupe set by `http.extend()`.
     *
     * @param enabled - `false` turns it off. Default: `true`.
     * @returns A new request with the setting.
     *
     * @example
     * const api = http.extend({ use: [dedupe] });
     * const [a, b] = await Promise.all([api.get('/api/me').dedupe(), api.get('/api/me').dedupe()]); // one fetch
     * @see tests/Unit/Request/FluentRequest
     */
    dedupe(enabled?: boolean): Chained<T, E, F, B>;
}

/**
 * @summary The method the cache plugin adds to a request.
 *
 * @template T - The type of the decoded body of a successful response.
 * @template E - The type of the decoded body of an error response.
 * @template F - The features of the client: the formats of `.as()` and the plugins installed.
 * @template B - Whether the request has a body: `post`, `put` and `patch`.
 *
 * @example
 * await http.extend({ use: [cache] }).get('/api/users').cache({ ttl: 60_000 });
 */
export interface RequestCache<T, E, F extends Feature, B extends boolean> {
    /**
     * @summary Answers a GET request from memory while the stored response is fresh.
     *
     * @description A response is returned from memory for `ttl` ms, for `stale` more ms at once while a request
     * refreshes it, and after that the request asks the server with `If-None-Match` and `If-Modified-Since`, so a
     * `304` returns the stored body. `false` turns off the cache set by `http.extend()` for this request.
     *
     * @param cache - How long a response is kept, or `false`.
     * @returns A new request with the setting.
     *
     * @example
     * const api = http.extend({ use: [cache] });
     * const { data } = await api.get('/api/users').cache({ ttl: 60_000 }); // from memory for a minute
     * @see tests/Unit/Request/FluentRequest
     */
    cache(cache: Cache | false): Chained<T, E, F, B>;
}

/**
 * @summary The method the paginate plugin adds to a request.
 *
 * @template T - The type of the decoded body of a page.
 * @template E - The type of the decoded body of an error response.
 *
 * @example
 * for await (const { data } of http.extend({ use: [paginate] }).get<User[]>('/api/users').paginate()) show(data);
 */
export interface RequestPaginate<T, E> {
    /**
     * @summary Walks the pages of the request: `for await` sends it, then the request of each next page.
     *
     * @description The next page is the `rel="next"` link of the `Link` header (GitHub, GitLab), or the URL that
     * `next(data, response)` returns, relative to the URL of the page. Each page is `{ data, error }`; the walk ends
     * after a page without a next one, after `max` pages or after the first error, which is the last page given.
     * The next pages keep the method, headers, body and options of the request, but not the parameters of
     * `.query()`: the URL of a next page holds its own.
     *
     * @param options - How the next page is found and how many pages are read.
     * @returns The results of the pages, one at a time.
     *
     * @example
     * const api = http.extend({ use: [paginate] });
     * for await (const { data, error } of api.get<User[]>('/api/users').paginate({ max: 10 })) show(data ?? error);
     * const cursor = api.get<Page>('/api/feed').paginate({ next: (page) => page.next && `/api/feed?after=${page.next}` });
     * @see tests/Unit/Request/FluentRequest
     */
    paginate(options?: Pagination<T>): AsyncIterable<Result<T, E>>;
}

/**
 * @summary The method the progress plugin adds to every request.
 *
 * @template T - The type of the decoded body of a successful response.
 * @template E - The type of the decoded body of an error response.
 * @template F - The features of the client: the formats of `.as()` and the plugins installed.
 * @template B - Whether the request has a body: `post`, `put` and `patch`.
 *
 * @example
 * await http.extend({ use: [progress] }).get('/files/video.mp4').onDownloadProgress(show);
 */
export interface RequestDownload<T, E, F extends Feature, B extends boolean> {
    /**
     * @summary Calls `listener` while the body of the response is received.
     *
     * @description `total` and `percent` come from `Content-Length`; without it, or for a compressed body, only
     * `loaded` is given. A retried request reports each attempt from zero.
     *
     * @param listener - Receives `{ loaded, total?, percent? }`.
     * @returns A new request with the listener.
     *
     * @example
     * const api = http.extend({ use: [progress] });
     * await api.get('/files/video.mp4').onDownloadProgress(({ percent }) => (bar.value = percent ?? 0));
     * @see tests/Unit/Request/FluentRequest
     */
    onDownloadProgress(listener: ProgressListener): Chained<T, E, F, B>;
}

/**
 * @summary The method the progress plugin adds to a request with a body.
 *
 * @template T - The type of the decoded body of a successful response.
 * @template E - The type of the decoded body of an error response.
 * @template F - The features of the client: the formats of `.as()` and the plugins installed.
 * @template B - Whether the request has a body: `post`, `put` and `patch`.
 *
 * @example
 * await http.extend({ use: [progress] }).post('/api/upload').body(formData).onUploadProgress(show);
 */
export interface RequestUpload<T, E, F extends Feature, B extends boolean> {
    /**
     * @summary Calls `listener` while the body of the request is sent.
     *
     * @description The request then goes through `XMLHttpRequest`, because `fetch` cannot report upload progress.
     * XHR reads the response whole, cannot send a `ReadableStream` and ignores `keepalive`. In Node there is no XHR:
     * the request goes through `fetch` and the listener is not called.
     *
     * @param listener - Receives `{ loaded, total?, percent? }`.
     * @returns A new request with the listener.
     *
     * @example
     * const api = http.extend({ use: [progress] });
     * await api.post('/api/upload').body(formData).onUploadProgress(({ percent }) => (bar.value = percent ?? 0));
     * @see tests/Unit/Request/FluentRequest
     */
    onUploadProgress(listener: ProgressListener): Chained<T, E, F, B>;
}

/**
 * @summary The method of a request with a body: only `post`, `put` and `patch` have it.
 *
 * @template T - The type of the decoded body of a successful response.
 * @template E - The type of the decoded body of an error response.
 * @template F - The features of the client: the formats of `.as()` and the plugins installed.
 * @template B - Whether the request has a body: `post`, `put` and `patch`.
 *
 * @example
 * const { data } = await http.post<User>('/api/users').body({ name: 'Alice' });
 */
export interface RequestBody<T, E, F extends Feature, B extends boolean> {
    /**
     * @summary Sets the body; its type decides the encoding and the Content-Type.
     *
     * @description `FormData`, `URLSearchParams`, `Blob`, `ArrayBuffer`, typed arrays, streams and strings are sent
     * as they are; any other object, array, number or boolean is sent as JSON with
     * `Content-Type: application/json`. A Content-Type set with `.headers()` wins.
     *
     * @param body - The body.
     * @returns A new request with the body.
     *
     * @example
     * await http.post('/api/users').body({ name: 'Alice' }); // JSON
     * await http.post('/api/avatar').body(formData); // multipart/form-data
     * @see tests/Unit/Request/FluentRequest
     */
    body(body: Payload): Chained<T, E, F, B>;
}

/**
 * @summary A request with the methods its client has: the core ones, a body for `post`, `put` and `patch`, and the
 * methods of the installed plugins.
 *
 * @template T - The type of the decoded body of a successful response.
 * @template E - The type of the decoded body of an error response.
 * @template F - The features of the client: the formats of `.as()` and the plugins installed.
 * @template B - Whether the request has a body: `post`, `put` and `patch`.
 *
 * @example
 * const request: Chained<User, unknown, 'json' | 'text', false> = http.get<User>('/api/users/1');
 */
export type Chained<T, E, F extends Feature, B extends boolean> = RequestBase<T, E, F, B> &
    ('schema' extends F ? RequestSchema<E, F, B> : unknown) &
    ('retry' extends F ? RequestRetry<T, E, F, B> : unknown) &
    ('dedupe' extends F ? RequestDedupe<T, E, F, B> : unknown) &
    ('cache' extends F ? RequestCache<T, E, F, B> : unknown) &
    ('paginate' extends F ? RequestPaginate<T, E> : unknown) &
    ('progress' extends F ? RequestDownload<T, E, F, B> : unknown) &
    (B extends true ? RequestBody<T, E, F, B> & ('progress' extends F ? RequestUpload<T, E, F, B> : unknown) : unknown);

/**
 * @summary A request of `get`, `head` and `delete`: sent when it is awaited.
 *
 * @template T - The type of the decoded body of a successful response.
 * @template E - The type of the decoded body of an error response.
 * @template F - The features of the client: the formats of `.as()` and the plugins installed.
 *
 * @example
 * const { data, error } = await http.get<User[]>('/api/users').query({ page: 2 }).timeout(5000);
 */
export type HttpRequest<T, E = unknown, F extends Feature = Feature> = Chained<T, E, F, false>;

/**
 * @summary A request of `post`, `put` and `patch`: the methods of `HttpRequest` plus `body()`.
 *
 * @template T - The type of the decoded body of a successful response.
 * @template E - The type of the decoded body of an error response.
 * @template F - The features of the client: the formats of `.as()` and the plugins installed.
 *
 * @example
 * const { data } = await http.post<User>('/api/users').body({ name: 'Alice' });
 */
export type BodyRequest<T, E = unknown, F extends Feature = Feature> = Chained<T, E, F, true>;
