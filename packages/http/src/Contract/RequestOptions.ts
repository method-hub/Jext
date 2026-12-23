import type { Cache } from '@Http/Contract/Cache';
import type { Query } from '@Http/Contract/Query';
import type { Payload } from '@Http/Contract/Payload';
import type { Feature, Installed } from '@Http/Contract/Feature';
import type { FormatName } from '@Http/Contract/Format';
import type { StandardSchema } from '@Http/Contract/StandardSchema';
import type { Retry } from '@Http/Contract/RetryOptions';
import type { ProgressListener } from '@Http/Contract/Progress';
import type { FetchInit } from '@Http/Contract/FetchInit';
import type { HeadersInput } from '@Http/Contract/HeadersInput';

/**
 * @summary Options of any request, named exactly like the chain methods of `HttpRequest`.
 *
 * @template F - The features of the client: an option of a plugin that is not installed has the type `never`.
 */
export interface RequestOptions<F extends Feature = Feature> {
    /** Same as `.headers()`: the headers of this request, over the headers of the client; `undefined` removes one. */
    headers?: HeadersInput;
    /** Same as `.query()`: query parameters added to the URL. */
    query?: Query;
    /** Same as `.signal()`: aborts the request, its retries and their waits. */
    signal?: AbortSignal;
    /** Same as `.keepalive()`: lets the request outlive the page, like `fetch(url, { keepalive: true })`. */
    keepalive?: boolean;
    /** Same as `.init()`: options of `fetch` such as `credentials` or `cache`, over the `init` of the client. */
    init?: FetchInit;
    /** Same as `.timeout()`: the time one attempt may take, in ms; `0` turns off the timeout of the client. */
    timeout?: number;
    /** Same as `.retry()` (retry plugin): how failed attempts are repeated; `0` turns off the retries of the client. */
    retry?: Installed<'retry', F, Retry>;
    /** Same as `.dedupe()`: share the response with an identical request in flight; `false` turns it off. */
    dedupe?: Installed<'dedupe', F, boolean>;
    /** Same as `.cache()`: answer a GET from memory while the stored response is fresh; `false` turns it off. */
    cache?: Installed<'cache', F, Cache | false>;
    /** Same as `.onDownloadProgress()`: called while the body of the response is received. */
    onDownloadProgress?: Installed<'progress', F, ProgressListener>;
    /** Same as `.as()`; the type is not inferred from the options object, use `.as()` for that. */
    as?: FormatName<F>;
    /** Same as `.errorAs()`; the type is not inferred from the options object, use `.errorAs()` for that. */
    errorAs?: FormatName<F>;
    /** Same as `.schema()`; the type is not inferred from the options object, use `.schema()` for that. */
    schema?: Installed<'schema', F, StandardSchema>;
}

/**
 * @summary Options of a request that carries a body (`post`, `put`, `patch`).
 *
 * @template F - The features of the client.
 */
export interface BodyRequestOptions<F extends Feature = Feature> extends RequestOptions<F> {
    /** Same as `.body()`: the body of the request; an object is sent as JSON. */
    body?: Payload;
    /** Same as `.onUploadProgress()`: called while the body is sent; the request goes through `XMLHttpRequest`. */
    onUploadProgress?: Installed<'progress', F, ProgressListener>;
}
