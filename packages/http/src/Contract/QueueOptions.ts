/**
 * @summary How often the requests of a client may start: `rate: { count: 10, per: 1000 }` is ten a second.
 */
export interface Rate {
    /** How many requests may start in one window. */
    count: number;
    /** The length of the window, in ms. */
    per: number;
}

/**
 * @summary How the queue plugin holds back the requests of a client: how many may be in flight and how often they
 * may start.
 */
export interface QueueOptions {
    /** How many requests may wait for their response at once; the others wait in the queue. */
    limit?: number;
    /** How many requests may start in a window of time, for an API with a rate limit. */
    rate?: Rate;
}
