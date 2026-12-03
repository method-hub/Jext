import type { Feature, Installed } from '@Http/Contract/Feature';
import type { DeliveryOptions } from '@Http/Contract/DeliveryOptions';
import type { Hooks } from '@Http/Contract/Hooks';
import type { FetchInit } from '@Http/Contract/FetchInit';
import type { Fetch } from '@Http/Contract/Fetch';

/**
 * @summary Settings shared by every request of a client created with `http.extend()`.
 *
 * @template F - The features of the client: `dedupe` needs the dedupe plugin, `sameOrigin` the same-origin plugin.
 */
export interface ClientOptions<F extends Feature = Feature> extends DeliveryOptions<F> {
    /** Prefixed to every relative URL: `baseUrl: 'https://api.example.com/v2'` + `'/users'`. */
    baseUrl?: string;
    /** Sent with every request; a header set on the request replaces the same header here. */
    headers?: HeadersInit;
    /** Called around every request (hooks plugin); `extend()` adds them after the hooks of the client it extends. */
    hooks?: Installed<'hooks', F, Hooks>;
    /** Options of `fetch` for every request (`credentials: 'include'`); a request's own `init` replaces a field. */
    init?: FetchInit;
    /** `true`: an absolute URL to another origin than `baseUrl` fails unsent; needs the same-origin plugin. */
    sameOrigin?: Installed<'sameOrigin', F, boolean>;
    /** The `fetch` that sends the requests: a wrapper for logs, tests or a framework. Default: the global `fetch`. */
    fetch?: Fetch;
}
