import type { Result } from '@Http/Contract/Result';
import type { Sender } from '@Http/Contract/Sender';
import type { BodyRequest, HttpRequest } from '@Http/Contract/HttpRequest';
import type { BodyRequestOptions, RequestOptions } from '@Http/Contract/RequestOptions';
import type { SendOptions } from '@Http/Contract/SendOptions';
import type { ClientOptions } from '@Http/Contract/ClientOptions';
import type { Hooks, Outgoing } from '@Http/Contract/Hooks';
import type { Kernel } from '@Http/Contract/Kernel';
import type { Plugin } from '@Http/Contract/Plugin';
import type { Run, Sharing } from '@Http/Contract/Sharing';
import type { NdjsonOptions, StreamOptions } from '@Http/Contract/StreamOptions';
import type { NdjsonRequest, StreamRequest } from '@Http/Contract/StreamRequest';
import type { Page, Pagination } from '@Http/Contract/Pagination';
import type { HeadersInput } from '@Http/Contract/HeadersInput';
import type { GroupOptions, Requests } from '@Http/Contract/Group';
import HttpError from '@Http/Error/HttpError';
import Kit from '@Http/Root/Kit';
import FluentRequest from '@Http/Request/FluentRequest';
import BaseUrl from '@Http/Request/BaseUrl';
import HeaderFields from '@Http/Request/HeaderFields';
import Delivery from '@Http/Delivery/Delivery';

/**
 * @summary Facade for executing HTTP requests with automatic response type detection.
 *
 * @description Decodes a response with the `Kit` it is built from: the decoders of the core, chosen by the
 * Content-Type and Content-Disposition headers, and those of the installed plugins. Asks the kit for what plugins
 * add: the transport of a request with progress listeners, the sharing of identical requests, the streams of server
 * events and of NDJSON. Nothing is thrown: every outcome is returned as `{ data, error }`. Its public type is `Http` of
 * `Contract/Client.ts`, which shows only the methods of the installed plugins.
 *
 * @example
 * import { http } from '@metapraxis/jext-http';
 *
 * const { data: users, error } = await http.get<User[]>('/api/users');
 * if (error) console.log(error.status, error.data);
 * @see tests/Feature/Http
 */
export default class Http implements Sender, Kernel {
    private readonly kit: Kit;
    private readonly defaults: Readonly<ClientOptions>;
    private readonly deliveryDefaults?: SendOptions;
    private readonly hooks: readonly Hooks[];
    private readonly sharing: Sharing | null;

    constructor(
        kit: Kit,
        defaults: ClientOptions = {},
        hooks: readonly Hooks[] = defaults.hooks ? [defaults.hooks] : []
    ) {
        this.kit = kit;
        this.defaults = defaults;

        // send() merges the options of the client only when it has a delivery option: a new one goes into this list
        // (tests/Unit/Http/Http.extend.delivery.types.test.ts fails until it does)
        if (defaults.timeout || defaults.retry || defaults.cache || defaults.dedupe || defaults.queue) {
            this.deliveryDefaults = defaults;
        }

        this.hooks = hooks;
        this.sharing = kit.share();
    }

    /** @inheritDoc */
    public extend(options: ClientOptions & { use?: readonly Plugin[] }): Http {
        const headers =
            this.defaults.headers || options.headers
                ? HeaderFields.apply(HeaderFields.apply(new Headers(), this.defaults.headers), options.headers)
                : void 0;
        const { use = [], ...settings } = options;
        const hooks = options.hooks ? [...this.hooks, options.hooks] : this.hooks;
        const kit = this.kit.with(use);
        const init = { ...this.defaults.init, ...options.init };

        return new Http(kit, { ...this.defaults, ...settings, headers, init }, hooks);
    }

    /** @inheritDoc */
    public clearCache(): void {
        this.sharing?.clear();
    }

    /** @inheritDoc */
    public sse(url: string | URL, options: StreamOptions = {}): StreamRequest {
        return this.kit.part('open', 'sse')(this, String(url), options);
    }

    /** @inheritDoc */
    public ndjson<T = unknown>(url: string | URL, options: NdjsonOptions = {}): NdjsonRequest<T> {
        return this.kit.part('feed', 'ndjson')(this, String(url), options) as NdjsonRequest<T>;
    }

    /** @inheritDoc */
    public get<T, E = unknown>(url: string | URL, options: RequestOptions = {}): HttpRequest<T, E> {
        return this.request<T, E>('GET', url, options);
    }

    /** @inheritDoc */
    public head<T = null, E = unknown>(url: string | URL, options: RequestOptions = {}): HttpRequest<T, E> {
        return this.request<T, E>('HEAD', url, options);
    }

    /** @inheritDoc */
    public delete<T, E = unknown>(url: string | URL, options: RequestOptions = {}): HttpRequest<T, E> {
        return this.request<T, E>('DELETE', url, options);
    }

    /** @inheritDoc */
    public post<T, E = unknown>(url: string | URL, options: BodyRequestOptions = {}): BodyRequest<T, E> {
        return this.request<T, E>('POST', url, options);
    }

    /** @inheritDoc */
    public put<T, E = unknown>(url: string | URL, options: BodyRequestOptions = {}): BodyRequest<T, E> {
        return this.request<T, E>('PUT', url, options);
    }

    /** @inheritDoc */
    public patch<T, E = unknown>(url: string | URL, options: BodyRequestOptions = {}): BodyRequest<T, E> {
        return this.request<T, E>('PATCH', url, options);
    }

    /** @inheritDoc */
    public async send<T, E = unknown>(
        url: string | URL | Request,
        init: RequestInit = {},
        options: SendOptions = {}
    ): Promise<Result<T, E>> {
        // The options of the request go over those of the client: the cache plugin reads its own from here too
        const settings = this.deliveryDefaults ? { ...this.deliveryDefaults, ...options } : options;
        let response: Response;

        try {
            response = await this.deliver(url, init, settings);
        } catch (cause: unknown) {
            if (cause instanceof HttpError) {
                return { data: null, error: cause as HttpError<E> };
            }

            const failure = { status: 0, response: null, data: null, cause };

            return {
                data: null,
                error: new HttpError<E>(
                    Http.timedOut(cause, settings.timeout, init.signal) ?? 'The request got no response',
                    failure
                ),
            };
        }

        if (!response.ok) {
            return { data: null, error: (await this.failure(response, settings.errorAs)) as HttpError<E> };
        }

        return this.success<T, E>(response, settings, init.signal);
    }

    /**
     * @summary Sends one request as the client does, with its `baseUrl`, headers, token and hooks, without retries.
     *
     * @description What a plugin uses to send its own requests: the sse plugin opens each connection with it.
     *
     * @param url - The resource URL.
     * @param init - The settings of the request.
     * @returns The response after the `afterResponse` hooks.
     */
    public async exchange(url: string, init: RequestInit): Promise<Response> {
        const send = this.kit.fetch(this.defaults.fetch);

        return this.signed(this.prepare(url, init), (request) => send(request.url, request.init));
    }

    /** @inheritDoc */
    public all(requests: Requests, options?: GroupOptions): Promise<unknown> {
        return this.kit.part('group', 'queue')('all', requests, options);
    }

    /** @inheritDoc */
    public allSettled(requests: Requests, options?: GroupOptions): Promise<unknown> {
        return this.kit.part('group', 'queue')('allSettled', requests, options);
    }

    /** @inheritDoc */
    public any(requests: Requests, options?: GroupOptions): Promise<unknown> {
        return this.kit.part('group', 'queue')('any', requests, options);
    }

    /** @inheritDoc */
    public race(requests: Requests, options?: GroupOptions): Promise<unknown> {
        return this.kit.part('group', 'queue')('race', requests, options);
    }

    /** @inheritDoc */
    public paginate<T, E>(page: Page<T, E>, options: Pagination<T>): AsyncIterable<Result<T, E>> {
        return this.kit.part('paginate', 'paginate')(page, options);
    }

    /**
     * @summary Builds the error of an error status, with its body decoded into `error.data`.
     *
     * @param response - The response with an error status.
     * @param format - The format of its body; without it the `errorAs` of the client, then the chain.
     * @returns The error, its message the status and its text.
     */
    public async failure(response: Response, format = this.defaults.errorAs): Promise<HttpError> {
        const message = `${response.status} ${response.statusText}`.trim();
        const data = await this.errorBody<unknown>(response, format);

        return new HttpError(message, { status: response.status, response, data });
    }

    /**
     * @summary Applies the client to a request: the hooks, the shared request in flight, the transport.
     *
     * @param url - The resource URL or a `Request`.
     * @param init - The settings of the request.
     * @param options - The delivery options: timeout, retries, dedupe, progress.
     * @returns The response after the `afterResponse` hooks.
     */
    private deliver(url: string | URL | Request, init: RequestInit, options: SendOptions): Promise<Response> {
        const outgoing = this.prepare(url, init, (options as RequestOptions).headers);

        return this.signed(outgoing, (request) => this.transmit(request, options));
    }

    /**
     * @summary Signs the request with the token of the client (auth plugin) and sends it through the hooks; without
     * `auth` it goes to the hooks straight away.
     *
     * @param outgoing - The request before the token and the hooks.
     * @param send - Sends the request the `beforeRequest` hooks return.
     * @returns The response after the `afterResponse` hooks.
     */
    private signed(outgoing: Outgoing, send: (request: Outgoing) => Promise<Response>): Promise<Response> {
        const { auth } = this.defaults;

        if (auth) {
            return this.kit.part('authorize', 'auth')(auth, outgoing, (request) => this.hooked(request, send));
        }

        return this.hooked(outgoing, send);
    }

    /**
     * @summary Sends the request through the hooks of the client (hooks plugin), or straight away when it has none.
     *
     * @param outgoing - The request before the hooks.
     * @param send - Sends the request the `beforeRequest` hooks return.
     * @returns The response after the `afterResponse` hooks.
     */
    private hooked(outgoing: Outgoing, send: (request: Outgoing) => Promise<Response>): Promise<Response> {
        // Without hooks the core needs no plugin, and the response goes straight back
        return this.hooks.length === 0 ? send(outgoing) : this.kit.part('hook', 'hooks')(this.hooks, outgoing, send);
    }

    /**
     * @summary The request with `baseUrl` and the headers of the client; a `Request` object stays as it is.
     *
     * @param url - The resource URL or a `Request`.
     * @param request - The settings of the request.
     * @param removed - The headers of the request as it was given: a name with the value `undefined` is removed from
     * the headers of the client.
     * @returns The request as hooks see it.
     * @throws {HttpError} When `sameOrigin` is on and the URL leads to another origin, or the plugin is missing.
     */
    private prepare(url: string | URL | Request, request: RequestInit, removed?: HeadersInput): Outgoing {
        const { baseUrl, sameOrigin } = this.defaults;
        // The options of fetch of the client go under those of the request
        const init = { ...this.defaults.init, ...request };
        const isRequest = typeof url !== 'string' && url instanceof Request;
        const target = isRequest ? url.url : BaseUrl.resolve(baseUrl, String(url));

        if (sameOrigin) {
            this.kit.part('guard', 'sameOrigin')(baseUrl, target);
        }

        if (isRequest) {
            return { url, init };
        }

        if (!this.defaults.headers && !init.headers && !removed) {
            return { url: target, init };
        }

        // A copy, so a hook that changes the headers in place does not change the client; the headers of the request go
        // over it, then those it removes are taken out
        const headers = HeaderFields.apply(
            HeaderFields.apply(new Headers(this.defaults.headers as HeadersInit), init.headers),
            removed
        );

        init.headers = headers;

        return { url: target, init };
    }

    /**
     * @summary Sends the request through `Delivery` with the transport of the kit, through the sharing of the
     * plugins (dedupe, cache) when one is installed.
     *
     * @description A sharing turns off the option it handled before it calls `run`, so an option still on there
     * (`dedupe`, `cache`, `queue`) has no plugin.
     * @param request - The request after the `beforeRequest` hooks.
     * @param options - The delivery options.
     * @returns The response.
     * @throws {HttpError} When the request asks for progress, dedupe, cache or a queue and its plugin is not installed.
     */
    private transmit(request: Outgoing, options: SendOptions): Promise<Response> {
        const transport = this.kit.transport(request.url, options, this.defaults.fetch);
        const run: Run = (init, rest) => {
            const left = (['dedupe', 'cache', 'queue'] as const).find((option) => (rest as ClientOptions)[option]);

            if (left) {
                throw Kit.missing(left);
            }

            if (!options.retry) {
                return Delivery.send({ url: request.url, init }, options.timeout, transport);
            }

            // The queue plugin may give `pace`: every attempt after the first waits for the rate of the queue
            const { pace } = rest as SendOptions & { pace?: () => Promise<void> };
            let first = true;

            return this.kit.part('retry', 'retry')({ url: request.url, init }, options.retry, {
                send: async (url, settings) => {
                    if (!first && pace) {
                        await pace();
                    }

                    first = false;

                    return Delivery.send({ url, init: settings }, options.timeout, transport);
                },
            });
        };

        return this.sharing ? this.sharing.share(request, options, run) : run(request.init, options);
    }

    /**
     * @summary The message of an error caused by a timeout, before the headers or while the body is read.
     *
     * @description The number of milliseconds is named only when the timeout of an attempt ended it: a signal of the
     * caller made with `AbortSignal.timeout()` times out too, but its time is not known here.
     * @param cause - What the transport or the reading of the body rejected with.
     * @param timeout - The timeout of one attempt in ms, `0` or none when it is off.
     * @param signal - The signal of the caller.
     * @returns The message, `null` when the cause is not a timeout.
     * @see tests/Feature/Http
     */
    private static timedOut(
        cause: unknown,
        timeout: number | undefined,
        signal: AbortSignal | null | undefined
    ): string | null {
        if (Delivery.errorName(cause) !== 'TimeoutError') {
            return null;
        }

        const attempt = timeout && !signal?.aborted;

        return attempt ? `The request timed out after ${timeout} ms` : 'The request timed out';
    }

    /**
     * @summary Creates the request object of a method helper.
     *
     * @param method - The HTTP method.
     * @param url - The resource URL.
     * @param options - The settings of the request.
     * @returns The request object.
     * @see tests/Unit/Http
     */
    private request<T, E>(method: string, url: string | URL, options: BodyRequestOptions): FluentRequest<T, E> {
        return new FluentRequest<T, E>(this, { method, url: String(url), options });
    }

    /**
     * @summary Decodes a 2xx response, with the chosen format or by Content-Type, then validates it with the schema
     * through the schema plugin.
     *
     * @param response - The 2xx response.
     * @param settings - The format and the schema, and the timeout of an attempt, which goes on while the body is read.
     * @param signal - The caller's signal: an abort before the body is decoded fails the request.
     * @returns The data, or an `HttpError` when the body cannot be decoded, timed out, the caller aborted or a plugin
     * is missing.
     */
    private async success<T, E>(
        response: Response,
        { format, schema, timeout }: SendOptions,
        signal: AbortSignal | null | undefined
    ): Promise<Result<T, E>> {
        let data: unknown;

        try {
            data = format ? await this.kit.pick(response, format) : await this.kit.decode(response);
            // A response shared by the dedupe plugin goes on downloading for the other callers after this one aborts
            signal?.throwIfAborted();

            if (schema) {
                // The check of the plugin never throws: only a missing plugin lands in the catch
                return (await this.kit.part('check', 'schema')(data, schema, response)) as Result<T, E>;
            }
        } catch (cause: unknown) {
            if (cause instanceof HttpError) {
                return { data: null, error: cause as HttpError<E> };
            }

            const failure = { status: response.status, response, data: null, cause };
            // A timeout while the body is read says so, as before the headers; the status and the response stay
            const message = Http.timedOut(cause, timeout, signal) ?? 'The response body could not be decoded';

            return { data: null, error: new HttpError<E>(message, failure) };
        }

        return { data: data as T, error: null, response };
    }

    /**
     * @summary Decodes the body of an error response with the chosen format, or with the chain without one.
     *
     * @param response - The error response.
     * @param format - The format of `errorAs`.
     * @returns The decoded body, `null` when it cannot be decoded.
     */
    private async errorBody<D>(response: Response, format?: string): Promise<D | null> {
        try {
            return (await (format ? this.kit.pick(response, format) : this.kit.decode(response))) as D;
        } catch {
            return null;
        }
    }
}
