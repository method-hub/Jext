import type { Cache } from '@Http/Contract/Cache';
import type { Outgoing } from '@Http/Contract/Hooks';
import type { SendOptions } from '@Http/Contract/SendOptions';
import type { Run, Sharing } from '@Http/Contract/Sharing';
import Inflight from '@Http/Delivery/Inflight';

/**
 * @summary A stored response: its body, status and headers, the URL it came from and when it was stored.
 */
interface Entry {
    /** The URL of the request, the path of which a request that changes data compares. */
    url: string;
    /** The body. */
    body: ArrayBuffer;
    /** The status, its text and the headers of the response. */
    init: { status: number; statusText: string; headers: [string, string][] };
    /** When the response was stored or confirmed by a 304, in ms since the epoch. */
    time: number;
}

/**
 * @summary A request the cache answers: its key, URL, settings and cache options, and how it goes on to the server.
 */
interface Lookup {
    /** The key from `Inflight.key()`. */
    key: string;
    /** The URL of the request. */
    url: string;
    /** The settings of the request. */
    init: RequestInit;
    /** How long a response is kept. */
    cache: Cache;
    /** Sends the request on: to the next sharing or to the client. */
    forward: (settings: RequestInit) => Promise<Response>;
}

/**
 * @summary Keeps the responses of GET requests in memory for a client (the cache plugin).
 *
 * @description A request with the `cache` option is answered from memory while the response is fresh (`ttl`),
 * and at once while it is stale (`stale` more ms) as a request refreshes it in the background. After that the
 * request goes to the server with `If-None-Match` and `If-Modified-Since` from the stored response, and a `304`
 * returns the stored body. Only a `200` without `Cache-Control: no-store` is stored. A POST, PUT, PATCH or DELETE
 * that succeeds drops the responses of its path, of the paths above it and below it. The requests that refresh
 * one key are shared, so the server gets one of them. Every caller gets a response of its own.
 */
export default class Store implements Sharing {
    private readonly entries = new Map<string, Entry>();
    private readonly next: Sharing | null;
    private flight = new Inflight();
    // Grows on clear(): a response asked for before it is not stored after it
    private generation = 0;

    /**
     * @summary Creates the cache of one client.
     *
     * @param next - The sharing of another plugin a request goes through after this one, `null` when there is none.
     */
    constructor(next: Sharing | null = null) {
        this.next = next;
    }

    /**
     * @summary Answers a GET request with a string URL from memory when `cache` is set, drops the stored responses
     * a request that changes data makes old, and passes every request on with `cache` off.
     *
     * @description A POST, PUT, PATCH or DELETE drops the stored responses of its path however it was sent: with a
     * string URL, as a `Request` object (its method and URL) or with a progress listener.
     *
     * @param request - The URL (or a `Request`) and the settings of the request.
     * @param options - The delivery options.
     * @param run - Sends the request with these settings.
     * @returns A response of its own for the caller.
     * @see tests/Unit/Delivery/Store
     */
    public share({ url, init }: Outgoing, options: SendOptions, run: Run): Promise<Response> {
        const { cache, ...rest } = options;
        const request = url instanceof Request ? url : null;
        const method = (init.method ?? request?.method ?? 'GET').toUpperCase();
        const forward = (settings: RequestInit): Promise<Response> =>
            this.next ? this.next.share({ url, init: settings }, rest, run) : run(settings, rest);
        const reads = method === 'GET' || method === 'HEAD' || method === 'OPTIONS';

        // A change drops what it made old however it was sent: as a Request object or with a progress listener too
        if (!reads) {
            return this.change(request?.url ?? (url as string), forward(init));
        }

        const local = !request && method === 'GET' && !options.onUploadProgress && !options.onDownloadProgress;

        return local && cache
            ? this.answer({ key: Inflight.key(url as string, init), url: url as string, init, cache, forward })
            : forward(init);
    }

    /**
     * @summary Forgets every stored response and the refreshes in flight, and clears the sharing of the next plugin:
     * what an app calls when the user signs in or out.
     *
     * @description A refresh that was in flight still answers its callers, but its response is not stored.
     * @see tests/Unit/Delivery/Store
     */
    public clear(): void {
        this.entries.clear();
        this.flight = new Inflight();
        this.generation += 1;
        this.next?.clear();
    }

    /**
     * @summary Answers from memory while the stored response is fresh or stale, otherwise waits for the server.
     *
     * @description A request whose signal has already aborted fails as it does without the cache, even when a
     * fresh response is stored.
     * @param lookup - The request.
     * @returns A response of its own for the caller.
     */
    private async answer(lookup: Lookup): Promise<Response> {
        const { key, init, cache } = lookup;

        init.signal?.throwIfAborted();

        const entry = this.entries.get(key);
        const age = entry ? Date.now() - entry.time : Infinity;
        const fresh = cache.ttl ?? 0;
        const refresh = (signal: AbortSignal | null): Promise<Response> =>
            this.flight.send(key, signal, (abort) => this.ask(lookup, abort));

        if (entry && age < fresh) {
            return Store.copy(entry);
        }

        if (entry && age < fresh + (cache.stale ?? 0)) {
            // The caller has its answer: its signal must not stop the refresh, and a failed refresh keeps the entry
            refresh(null).catch(() => null);

            return Store.copy(entry);
        }

        return refresh(init.signal ?? null);
    }

    /**
     * @summary Asks the server, with the validators of the stored response when there is one, and stores a `200`.
     *
     * @param lookup - The request.
     * @param signal - The signal of the shared refresh.
     * @returns The stored response on a `304`, the new one otherwise.
     */
    private async ask(lookup: Lookup, signal: AbortSignal): Promise<Response> {
        const { key, init, forward } = lookup;
        const { generation } = this;
        const entry = this.entries.get(key);
        const headers = Store.validators(init.headers, entry);
        const response = await forward({ ...init, headers, signal });

        if (response.status === 304 && entry) {
            entry.time = Date.now();

            return Store.copy(entry);
        }

        const fresh = response.status === 200;
        const forbidden = /no-store/iu.test(response.headers.get('cache-control') ?? '');

        // The server said not to keep it: the old entry goes too, so a longer ttl later cannot bring it back
        if (fresh && forbidden) {
            this.entries.delete(key);
        }

        return fresh && !forbidden && generation === this.generation ? this.save(lookup, response) : response;
    }

    /**
     * @summary Stores a response as the newest one and drops the oldest ones over the limit.
     *
     * @description The body is read from a clone, so the caller gets the response of the server itself, with its
     * `url` and `redirected`; the later copies from memory have neither.
     *
     * @param lookup - The request.
     * @param response - The response to store.
     * @returns The same response.
     */
    private async save({ key, url, cache }: Lookup, response: Response): Promise<Response> {
        const { status, statusText } = response;
        const entry: Entry = {
            url,
            body: await response.clone().arrayBuffer(),
            init: { status, statusText, headers: [...response.headers] },
            time: Date.now(),
        };
        const limit = cache.limit ?? 100;

        this.entries.delete(key);
        this.entries.set(key, entry);

        for (const old of this.entries.keys()) {
            if (this.entries.size <= limit) {
                break;
            }

            this.entries.delete(old);
        }

        return response;
    }

    /**
     * @summary Waits for a request that changes data and, when it succeeds, drops the stored responses of its path.
     *
     * @param url - The URL of the request.
     * @param sent - The response of the request.
     * @returns The same response.
     */
    private async change(url: string, sent: Promise<Response>): Promise<Response> {
        const response = await sent;

        if (response.ok) {
            this.drop(Store.path(url));
        }

        return response;
    }

    /**
     * @summary Drops the stored responses of a path, of the paths above it and of the paths below it.
     *
     * @param path - The path a request changed.
     */
    private drop(path: string): void {
        // A response asked for before the change may hold the old data: it is not stored
        this.generation += 1;

        for (const [key, entry] of this.entries) {
            const other = Store.path(entry.url);
            const related = other === path || other.startsWith(`${path}/`) || path.startsWith(`${other}/`);

            if (related) {
                this.entries.delete(key);
            }
        }
    }

    /**
     * @summary The headers of a request with `If-None-Match` and `If-Modified-Since` from the stored response, unless
     * the request sets them.
     *
     * @param sent - The headers of the request.
     * @param entry - The stored response, if there is one.
     * @returns The headers to send.
     */
    private static validators(sent: HeadersInit | undefined, entry: Entry | undefined): Headers {
        const headers = new Headers(sent);
        const stored = new Headers(entry?.init.headers);
        const pairs: [string, string | null][] = [
            ['If-None-Match', stored.get('etag')],
            ['If-Modified-Since', stored.get('last-modified')],
        ];

        for (const [name, value] of pairs) {
            if (value && !headers.has(name)) {
                headers.set(name, value);
            }
        }

        return headers;
    }

    /**
     * @summary The URL, made absolute against the page in a browser, without its query, fragment and trailing slash.
     *
     * @param url - The URL.
     * @returns The path.
     * @see tests/Unit/Delivery/Store
     */
    public static path(url: string): string {
        // In a browser a relative URL and the absolute URL of a Request object name the same resource
        const page = (globalThis as { location?: Location }).location?.href;
        const absolute = page ? new URL(url, page).href : url;
        const [path] = absolute.split(/[?#]/u, 1);

        return path.replace(/\/+$/u, '');
    }

    /**
     * @summary A new response with the stored body, status and headers: a body can be read only once.
     *
     * @param entry - The stored response.
     * @returns The copy.
     */
    private static copy(entry: Entry): Response {
        return new Response(entry.body.slice(0), entry.init);
    }
}
