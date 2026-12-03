import type { Outgoing } from '@Http/Contract/Hooks';
import type { SendOptions } from '@Http/Contract/SendOptions';
import type { Run, Sharing } from '@Http/Contract/Sharing';

/**
 * @summary A caller of a shared request: how to answer it, its signal and how it leaves.
 */
interface Waiter {
    /** Gives the caller its copy of the response. */
    resolve: (response: Response) => void;
    /** Fails the wait of the caller. */
    reject: (error: Error) => void;
    /** The caller's signal, `null` when there is none. */
    signal: AbortSignal | null;
    /** Called when the caller's signal aborts. */
    leave: () => void;
}

/**
 * @summary A shared request: the controller that aborts it and the callers that wait for it or read its body.
 */
interface Entry {
    /** Aborts the shared request when every caller has left. */
    controller: AbortController;
    /** The callers that have not left: until the response arrives, then until its body is read to the end. */
    waiters: Set<Waiter>;
}

/**
 * @summary Lets identical requests sent while one is in flight share its response.
 *
 * @description The first caller starts the request, later callers with the same key join it. Every caller gets
 * its own `response.clone()`, because a body can be read only once. The entry is removed when the response
 * arrives, so this is not a cache: the next request goes to the network again. The shared request has its own
 * `AbortController`: a caller's signal stops only that caller's wait, and the request is aborted when every caller
 * has left. A caller may leave until the body of the shared response is read to its end, so an abort after the
 * headers stops the download too when nobody else reads it. `Inflight` reads the body of the shared response itself,
 * so the copies of the callers do not keep it in memory.
 */
export default class Inflight implements Sharing {
    private readonly entries = new Map<string, Entry>();
    private readonly next: Sharing | null;

    /**
     * @summary Creates the sharing of one client.
     *
     * @param next - The sharing of another plugin a request goes through after this one, `null` when there is none.
     */
    constructor(next: Sharing | null = null) {
        this.next = next;
    }

    /**
     * @summary Shares a GET or HEAD request with a string URL and without progress listeners when `dedupe` is on;
     * any other request runs on its own.
     *
     * @description The request goes on with `dedupe` off, so the next sharing and the client know it was handled.
     * Requests join only with the same `timeout` and `retry` as well as the same key: the settings of the first caller
     * apply to everyone who joins it.
     *
     * @param request - The URL (or a `Request`) and the settings of the request.
     * @param options - The delivery options.
     * @param run - Sends the request with these settings.
     * @returns A copy of the shared response, or the response of the request alone.
     * @see tests/Unit/Delivery/Inflight
     */
    public share({ url, init }: Outgoing, options: SendOptions, run: Run): Promise<Response> {
        const rest = { ...options, dedupe: false };
        const method = (init.method ?? 'GET').toUpperCase();
        const shareable =
            options.dedupe &&
            typeof url === 'string' &&
            (method === 'GET' || method === 'HEAD') &&
            !options.onUploadProgress &&
            !options.onDownloadProgress;
        const forward = (settings: RequestInit): Promise<Response> =>
            this.next ? this.next.share({ url, init: settings }, rest, run) : run(settings, rest);

        if (!shareable) {
            return forward(init);
        }

        // Other timeout or retries are another request: the first caller's settings would apply to all
        const key = `${Inflight.key(url, init)} ${JSON.stringify([options.timeout, options.retry])}`;

        return this.send(key, init.signal ?? null, (signal) => forward({ ...init, signal }));
    }

    /**
     * @summary The key of a request: its method, URL, headers (names are lowercased and sorted by `Headers`) and the
     * settings of `fetch` that change the response: `credentials`, `mode`, `cache` and `redirect`.
     *
     * @description A request with cookies and one without them are different requests, so they never share a
     * response.
     *
     * @param url - The URL of the request.
     * @param init - The settings of the request.
     * @returns The key.
     * @see tests/Unit/Delivery/Inflight
     */
    public static key(url: string, init: RequestInit): string {
        const { method = 'GET', credentials, mode, cache, redirect } = init;
        const headers = JSON.stringify([...new Headers(init.headers)]);

        return `${method.toUpperCase()} ${url} ${headers} ${credentials} ${mode} ${cache} ${redirect}`;
    }

    /**
     * @summary Forgets the requests in flight and clears the sharing of the next plugin: a request sent after this
     * goes to the server even when an identical one is in flight.
     *
     * @description The callers of the forgotten requests still get their responses.
     * @see tests/Unit/Delivery/Inflight
     */
    public clear(): void {
        this.entries.clear();
        this.next?.clear();
    }

    /**
     * @summary Joins the request in flight with this key, or starts it with `start`, and resolves with a copy of
     * its response.
     *
     * @param key - The key from `Inflight.key()`.
     * @param signal - The caller's signal; it stops only this caller's wait, until the body of the response is read.
     * @param start - Sends the request with the signal of the entry.
     * @returns A copy of the shared response.
     * @see tests/Unit/Delivery/Inflight
     */
    public send(
        key: string,
        signal: AbortSignal | null,
        start: (abort: AbortSignal) => Promise<Response>
    ): Promise<Response> {
        if (signal?.aborted) {
            return Promise.reject(Inflight.reason(signal));
        }

        const entry = this.entries.get(key) ?? this.open(key, start);

        return new Promise<Response>((resolve, reject) => {
            const waiter: Waiter = { resolve, reject, signal, leave: () => this.leave(key, entry, waiter) };

            entry.waiters.add(waiter);
            signal?.addEventListener('abort', waiter.leave, { once: true });
        });
    }

    /**
     * @summary Starts the shared request; its response or its error goes to every caller that waits.
     *
     * @param key - The key of the request.
     * @param start - Sends the request with the signal of the entry.
     * @returns The new entry.
     */
    private open(key: string, start: (abort: AbortSignal) => Promise<Response>): Entry {
        const controller = new AbortController();
        const entry: Entry = { controller, waiters: new Set() };

        start(controller.signal).then(
            (response) => this.answer(key, entry, response),
            // The rejection of the transport: an Error, maybe from another realm
            (error: Error) => {
                this.close(key, entry);
                Inflight.release(entry, (waiter) => waiter.reject(error));
            }
        );
        this.entries.set(key, entry);

        return entry;
    }

    /**
     * @summary Gives every caller a copy of the response, then reads the shared body to its end: until then a caller
     * may still leave.
     *
     * @param key - The key of the request.
     * @param entry - The shared request.
     * @param response - The shared response.
     */
    private answer(key: string, entry: Entry, response: Response): void {
        // A request sent from now on is a new one: this response may already be half read
        this.close(key, entry);

        for (const waiter of entry.waiters) {
            waiter.resolve(response.clone());
        }

        const end = (): void => Inflight.release(entry, () => null);
        const read = response.body ? response.body.pipeTo(new WritableStream()) : Promise.resolve();

        read.then(end, end);
    }

    /**
     * @summary Lets a caller go when its signal aborts; the last one to leave aborts the shared request.
     *
     * @param key - The key of the request.
     * @param entry - The shared request.
     * @param waiter - The caller that leaves.
     */
    private leave(key: string, entry: Entry, waiter: Waiter): void {
        const reason = Inflight.reason(waiter.signal);

        entry.waiters.delete(waiter);
        // Does nothing when the caller already has its copy: the client checks the caller's signal after the body
        waiter.reject(reason);

        if (entry.waiters.size === 0) {
            this.close(key, entry);
            entry.controller.abort(reason);
        }
    }

    /**
     * @summary Removes the entry, unless a newer request with the same key has replaced it.
     *
     * @param key - The key of the request.
     * @param entry - The entry to remove.
     */
    private close(key: string, entry: Entry): void {
        if (this.entries.get(key) === entry) {
            this.entries.delete(key);
        }
    }

    /**
     * @summary Stops listening to the signals of the callers of a request that has ended, after `settle` answers each.
     *
     * @param entry - The shared request.
     * @param settle - What each caller gets.
     */
    private static release(entry: Entry, settle: (waiter: Waiter) => void): void {
        for (const waiter of entry.waiters) {
            waiter.signal?.removeEventListener('abort', waiter.leave);
            settle(waiter);
        }

        entry.waiters.clear();
    }

    /**
     * @summary The error an aborted wait rejects with: the reason of the signal, or an `AbortError`.
     *
     * @param signal - The aborted signal.
     * @returns The error.
     */
    private static reason(signal: AbortSignal | null): Error {
        const reason: unknown = signal?.reason;

        // Not instanceof Error: a reason made by AbortSignal.timeout() may come from another realm
        return typeof reason === 'object' && reason !== null
            ? (reason as Error)
            : new DOMException('The operation was aborted', 'AbortError');
    }
}
