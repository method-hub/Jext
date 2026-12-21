import type { Outgoing } from '@Http/Contract/Hooks';
import type { SendOptions } from '@Http/Contract/SendOptions';

/**
 * @summary Sends a request with these settings through the transport of the client.
 *
 * @description The options are those the sharing passes on: a sharing turns its own option off (`dedupe`,
 * `cache`), and the client fails a request whose option no installed plugin handled.
 */
export type Run = (init: RequestInit, options: SendOptions) => Promise<Response>;

/**
 * @summary Stands between a client and the network for the requests it may answer itself: the dedupe plugin
 * shares a response between identical requests in flight, the cache plugin keeps responses.
 *
 * @description `Kit` chains the sharings of the installed plugins: each one gets the next as `next` and passes a
 * request on to it, the last one calls `run`.
 */
export interface Sharing {
    /**
     * @summary Answers the request, or passes it on to the next sharing or to `run`.
     *
     * @param request - The URL (or a `Request`) and the settings of the request.
     * @param options - The delivery options; `dedupe`, `cache` and the progress listeners decide what may be shared.
     * @param run - Sends the request with these settings: a shared request gets a signal of its own.
     * @returns The response, a copy of it for every caller.
     */
    share(request: Outgoing, options: SendOptions, run: Run): Promise<Response>;

    /**
     * @summary Forgets what this sharing keeps (stored responses, requests in flight) and clears the next sharing.
     */
    clear(): void;
}
