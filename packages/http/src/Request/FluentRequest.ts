import type { BodyRequest } from '@Http/Contract/HttpRequest';
import type { BodyRequestOptions } from '@Http/Contract/RequestOptions';
import type { Payload } from '@Http/Contract/Payload';
import type { Query } from '@Http/Contract/Query';
import type { Result } from '@Http/Contract/Result';
import type { Sender } from '@Http/Contract/Sender';
import type { Feature } from '@Http/Contract/Feature';
import type { FormatData, FormatName } from '@Http/Contract/Format';
import type { InferOutput, StandardSchema } from '@Http/Contract/StandardSchema';
import type { Retry } from '@Http/Contract/RetryOptions';
import type { ProgressListener } from '@Http/Contract/Progress';
import type { FetchInit } from '@Http/Contract/FetchInit';
import type { Cache } from '@Http/Contract/Cache';
import type { Pagination } from '@Http/Contract/Pagination';
import type { HeadersInput } from '@Http/Contract/HeadersInput';
import HttpError from '@Http/Error/HttpError';
import Encoder from '@Http/Request/Encoder';
import HeaderFields from '@Http/Request/HeaderFields';
import QueryString from '@Http/Request/QueryString';

/**
 * @summary What a request is: its method, URL and options.
 */
interface Target {
    /** The HTTP method in upper case. */
    method: string;
    /** The URL without the query parameters of `options`. */
    url: string;
    /** Everything set with the chain methods or the options object. */
    options: BodyRequestOptions;
}

/**
 * @summary The request object returned by `http.get()`, `http.post()` and the other method helpers.
 *
 * @description Nothing is sent until the request is awaited; the result is remembered, so awaiting it again does
 * not send it again. Every chain method returns a new request and leaves this one as it was, so a prepared
 * request can be reused. `Http` hands it out as `HttpRequest` or `BodyRequest`, which hide `body()` where a
 * request has no body.
 *
 * @template T - The type of the decoded body of a successful response.
 * @template E - The type of the decoded body of an error response.
 * @see tests/Unit/Request/FluentRequest
 */
export default class FluentRequest<T, E = unknown> implements BodyRequest<T, E> {
    private readonly sender: Sender;
    private readonly target: Target;
    private pending: Promise<Result<T, E>> | null = null;

    constructor(sender: Sender, target: Target) {
        this.sender = sender;
        this.target = target;
    }

    /** @inheritDoc */
    public headers(headers: HeadersInput): FluentRequest<T, E> {
        // A plain object keeps a removed header (undefined) until the headers of the client are merged in send()
        const merged = { ...HeaderFields.record(this.target.options.headers), ...HeaderFields.record(headers) };

        return this.with({ headers: merged });
    }

    /** @inheritDoc */
    public query(query: Query): FluentRequest<T, E> {
        return this.with({ query: { ...this.target.options.query, ...query } });
    }

    /** @inheritDoc */
    public body(body: Payload): FluentRequest<T, E> {
        return this.with({ body });
    }

    /** @inheritDoc */
    public signal(signal: AbortSignal): FluentRequest<T, E> {
        return this.with({ signal: this.join(signal) });
    }

    /** @inheritDoc */
    public keepalive(enabled = true): FluentRequest<T, E> {
        return this.with({ keepalive: enabled });
    }

    /** @inheritDoc */
    public init(init: FetchInit): FluentRequest<T, E> {
        return this.with({ init });
    }

    /** @inheritDoc */
    public timeout(ms: number): FluentRequest<T, E> {
        return this.with({ timeout: ms });
    }

    /** @inheritDoc */
    public retry(retry: Retry): FluentRequest<T, E> {
        return this.with({ retry });
    }

    /** @inheritDoc */
    public dedupe(enabled = true): FluentRequest<T, E> {
        return this.with({ dedupe: enabled });
    }

    /** @inheritDoc */
    public cache(cache: Cache | false): FluentRequest<T, E> {
        return this.with({ cache });
    }

    /** @inheritDoc */
    public onUploadProgress(listener: ProgressListener): FluentRequest<T, E> {
        return this.with({ onUploadProgress: listener });
    }

    /** @inheritDoc */
    public onDownloadProgress(listener: ProgressListener): FluentRequest<T, E> {
        return this.with({ onDownloadProgress: listener });
    }

    /** @inheritDoc */
    public as<K extends FormatName<Feature>>(format: K): FluentRequest<FormatData<Feature, K, T>, E> {
        return this.with<FormatData<Feature, K, T>>({ as: format });
    }

    /** @inheritDoc */
    public errorAs<K extends FormatName<Feature>>(format: K): FluentRequest<T, FormatData<Feature, K, E>> {
        return this.with({ errorAs: format }) as FluentRequest<T, FormatData<Feature, K, E>>;
    }

    /** @inheritDoc */
    public schema<S extends StandardSchema>(schema: S): FluentRequest<InferOutput<S>, E> {
        return this.with<InferOutput<S>>({ schema });
    }

    /**
     * @summary Sends the request once and resolves with its `Result`; this is what `await` calls.
     *
     * @description The first call builds the URL and `RequestInit` and hands them to the sender; the promise is
     * kept in `pending`, so later calls reuse it. A request that cannot be built (a body that cannot be
     * serialized to JSON) resolves with an `HttpError` with status `0` instead of rejecting.
     *
     * @param onFulfilled - Called with the result.
     * @param onRejected - Called if the sender rejects, which `Http` never does.
     * @returns The promise of what the callbacks return.
     * @see tests/Unit/Request/FluentRequest
     */
    public then<F = Result<T, E>, R = never>(
        onFulfilled?: ((result: Result<T, E>) => F | PromiseLike<F>) | null,
        onRejected?: ((reason: unknown) => R | PromiseLike<R>) | null
    ): Promise<F | R> {
        this.pending = this.pending ?? this.dispatch();

        return this.pending.then(onFulfilled, onRejected);
    }

    /** @inheritDoc */
    public async unwrap(): Promise<T> {
        const { data, error } = await this;

        if (error) {
            throw error;
        }

        return data;
    }

    /** @inheritDoc */
    public paginate(options: Pagination<T> = {}): AsyncIterable<Result<T, E>> {
        return this.sender.paginate<T, E>((url) => (url ? this.at(url) : this), options);
    }

    /**
     * @summary Builds the URL and `RequestInit` and hands them to the sender with the decoding and delivery options.
     *
     * @param group - The signal of a group starting its own execution of this request.
     * @returns The result of the sender, or an `HttpError` with status `0` when the request cannot be built.
     */
    public dispatch(group?: AbortSignal): Promise<Result<T, E>> {
        try {
            const { options } = this.target;
            const init = this.build(group);

            // The settings that went into the URL and RequestInit go along too: the sender reads only its own
            if ('as' in options) {
                const { as: format, ...rest } = options;

                return this.sender.send<T, E>(this.url(), init, { ...rest, format });
            }

            return this.sender.send<T, E>(this.url(), init, options);
        } catch (cause: unknown) {
            const failure = { status: 0, response: null, data: null, cause };

            return Promise.resolve({ data: null, error: new HttpError<E>('The request could not be built', failure) });
        }
    }

    /**
     * @summary Combines cancellation of this execution with the signal already on the request.
     *
     * @param signal - The additional signal.
     * @returns The signal to pass to fetch.
     */
    private join(signal: AbortSignal): AbortSignal {
        const own = this.target.options.signal;

        return own ? AbortSignal.any([own, signal]) : signal;
    }

    /**
     * @summary Copies this request with some options replaced; this request does not change.
     *
     * @param options - The options to set.
     * @returns The new request.
     */
    private with<U = T>(options: BodyRequestOptions): FluentRequest<U, E> {
        return new FluentRequest<U, E>(this.sender, {
            ...this.target,
            options: { ...this.target.options, ...options },
        });
    }

    /**
     * @summary Copies this request to another URL, a page of `.paginate()`: the URL of a next page already holds its
     * query, so the parameters of `.query()` are left out.
     *
     * @param url - The URL of the page.
     * @returns The new request.
     */
    private at(url: string): FluentRequest<T, E> {
        const { query: _query, ...options } = this.target.options;

        return new FluentRequest<T, E>(this.sender, { ...this.target, url, options });
    }

    /**
     * @summary Appends the query parameters to the URL.
     *
     * @returns The URL to send.
     */
    private url(): string {
        const { url, options } = this.target;

        return options.query ? QueryString.append(url, options.query) : url;
    }

    /**
     * @summary Builds the `RequestInit`: the options of `fetch` from `.init()`, then the method, headers, the encoded
     * body with its Content-Type, signal and keepalive; `duplex: 'half'` for a streamed body.
     *
     * @param group - The signal of the current group, when present.
     * @returns The settings for `fetch`.
     */
    private build(group?: AbortSignal): RequestInit {
        const { method, options } = this.target;
        const { body, contentType } = Encoder.encode(options.body ?? null);
        const init: RequestInit = {
            ...options.init,
            method,
            body,
            signal: group ? this.join(group) : (options.signal ?? null),
            keepalive: options.keepalive ?? false,
        };

        // fetch sends a streamed body only with duplex 'half' (Node, Chromium); lib.dom does not type it yet
        if (body instanceof ReadableStream) {
            Object.assign(init, { duplex: 'half' });
        }

        // Headers are built only when there are any: a request without them skips the cost of a Headers object
        if (options.headers || contentType) {
            const headers = HeaderFields.apply(new Headers(), options.headers);

            if (contentType && !headers.has('Content-Type')) {
                headers.set('Content-Type', contentType);
            }

            init.headers = headers;
        }

        return init;
    }
}
