/**
 * @summary How the cache plugin keeps the responses of GET requests in memory.
 */
export interface Cache {
    /** How long a stored response is fresh, in ms: it is returned without a request. `0` by default. */
    ttl?: number;
    /** How long after `ttl` a stored response is still returned at once while a request refreshes it, in ms. */
    stale?: number;
    /** How many responses the client keeps; the oldest one is dropped first. `100` by default. */
    limit?: number;
}
