import type { Feature, Installed } from '@Http/Contract/Feature';
import type { Retry } from '@Http/Contract/RetryOptions';

/**
 * @summary How a request travels: how long one attempt may take, how failed attempts are repeated and whether
 * identical requests in flight share one.
 *
 * @template F - The features of the client: `dedupe` needs the dedupe plugin.
 */
export interface DeliveryOptions<F extends Feature = Feature> {
    /** The time one attempt may take, in ms; `0` turns the timeout off. */
    timeout?: number;
    /** How many times, and when, a failed request is repeated; `0` turns retries off. */
    retry?: Retry;
    /** Identical GET and HEAD requests sent while one is in flight share its response; `false` turns it off. */
    dedupe?: Installed<'dedupe', F, boolean>;
}
