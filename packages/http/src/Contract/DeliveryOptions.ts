import type { Cache } from '@Http/Contract/Cache';
import type { Feature, Installed } from '@Http/Contract/Feature';
import type { Retry } from '@Http/Contract/RetryOptions';

/**
 * @summary How a request travels: how long one attempt may take, how failed attempts are repeated, whether
 * identical requests in flight share one and whether a stored response answers it.
 *
 * @template F - The features of the client: `retry` needs the retry plugin, `dedupe` the dedupe plugin, `cache` the cache
 * plugin.
 */
export interface DeliveryOptions<F extends Feature = Feature> {
    /** The time one attempt may take, in ms; `0` turns the timeout off. */
    timeout?: number;
    /** How many times, and when, a failed request is repeated (retry plugin); `0` turns retries off. */
    retry?: Installed<'retry', F, Retry>;
    /** Identical GET and HEAD requests sent while one is in flight share its response; `false` turns it off. */
    dedupe?: Installed<'dedupe', F, boolean>;
    /** A GET request is answered from memory while the stored response is fresh; `false` turns it off. */
    cache?: Installed<'cache', F, Cache | false>;
}
