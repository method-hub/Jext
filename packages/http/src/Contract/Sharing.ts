import type { Outgoing } from '@Http/Contract/Hooks';
import type { SendOptions } from '@Http/Contract/SendOptions';

/**
 * @summary Shares one response between identical requests in flight (the dedupe plugin).
 */
export interface Sharing {
    /**
     * @summary Runs the request, or joins an identical one in flight when the request may be shared.
     *
     * @param request - The URL (or a `Request`) and the settings of the request.
     * @param options - The delivery options; `dedupe` and the progress listeners decide whether it may be shared.
     * @param run - Sends the request with these settings: the shared request gets a signal of its own.
     * @returns The response, a copy of it for every caller.
     */
    share(request: Outgoing, options: SendOptions, run: (init: RequestInit) => Promise<Response>): Promise<Response>;
}
