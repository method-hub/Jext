import type { Feature, Installed } from '@Http/Contract/Feature';
import type { DeliveryOptions } from '@Http/Contract/DeliveryOptions';
import type { FormatName } from '@Http/Contract/Format';
import type { Hooks } from '@Http/Contract/Hooks';
import type { FetchInit } from '@Http/Contract/FetchInit';
import type { Fetch } from '@Http/Contract/Fetch';
import type { HeadersInput } from '@Http/Contract/HeadersInput';
import type { Auth } from '@Http/Contract/Auth';
import type { QueueOptions } from '@Http/Contract/QueueOptions';

/**
 * @summary Settings shared by every request of a client created with `http.extend()`.
 *
 * @template F - The features of the client: `dedupe` needs the dedupe plugin, `sameOrigin` the same-origin plugin.
 */
export interface ClientOptions<F extends Feature = Feature> extends DeliveryOptions<F> {
    /** Prefixed to every relative URL: `baseUrl: 'https://api.example.com/v2'` + `'/users'`. */
    baseUrl?: string;
    /** Sent with every request; a header set on the request replaces the same header here, `undefined` removes one. */
    headers?: HeadersInput;
    /** Called around every request (hooks plugin); `extend()` adds them after the hooks of the client it extends. */
    hooks?: Installed<'hooks', F, Hooks>;
    /** Options of `fetch` for every request (`credentials: 'include'`); a request's own `init` replaces a field. */
    init?: FetchInit;
    /** Decodes the body of every error as this format instead of detecting it; a request's own `errorAs` wins. */
    errorAs?: FormatName<F>;
    /** `true`: an absolute URL to another origin than `baseUrl` fails unsent; needs the same-origin plugin. */
    sameOrigin?: Installed<'sameOrigin', F, boolean>;
    /** Signs every request with a token and renews it once on a `401` (auth plugin). */
    auth?: Installed<'auth', F, Auth>;
    /** How many requests may be in flight at once and how often they may start (queue plugin). */
    queue?: Installed<'queue', F, QueueOptions>;
    /** The `fetch` that sends the requests: a wrapper for logs, tests or a framework. Default: the global `fetch`. */
    fetch?: Fetch;
}
