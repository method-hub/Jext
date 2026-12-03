import type { Result } from '@Http/Contract/Result';
import type { GroupMode, GroupOptions, Requests } from '@Http/Contract/Group';
import HttpError from '@Http/Error/HttpError';
import Queue from '@Http/Delivery/Queue';

/**
 * @summary Sends a group of requests at once and ends it like `Promise.all`, `allSettled`, `any` or `race`
 * (queue plugin).
 *
 * @description Every request gets the signal of the group: once the group has its result, the requests still running
 * or waiting are cancelled. `all` ends with the first error, `any` with the first success, `race` with the first
 * request that ends, `allSettled` when every request has ended. `limit` and `rate` hold the requests back through a
 * `Queue` of the group. Nothing is thrown: a failed group resolves with an `HttpError`.
 */
export default class Group {
    private readonly mode: GroupMode;
    private readonly requests: Requests;
    private readonly options: GroupOptions;
    private readonly results: Array<Result<unknown>> = [];
    private readonly total: number;
    private readonly controller = new AbortController();
    private resolve: (value: unknown) => void = () => void 0;
    private done = 0;

    /**
     * @summary Prepares one group.
     *
     * @param mode - How the group ends.
     * @param requests - The requests, as an array or an object.
     * @param options - The limits, the signal, the timeout and the progress of the group.
     */
    constructor(mode: GroupMode, requests: Requests, options: GroupOptions = {}) {
        this.mode = mode;
        this.requests = requests;
        this.options = options;
        this.total = Object.keys(requests).length;
    }

    /**
     * @summary Sends the requests and resolves with the result of the group.
     *
     * @param mode - How the group ends.
     * @param requests - The requests, as an array or an object.
     * @param options - The limits, the signal, the timeout and the progress of the group.
     * @returns `{ data, error }` for `all`; the results under the same indexes or keys for `allSettled`; the result
     * of the winning request for `any` and `race`, or an `HttpError` when no request succeeded.
     * @see tests/Unit/Delivery/Group
     */
    public static run(mode: GroupMode, requests: Requests, options?: GroupOptions): Promise<unknown> {
        return new Group(mode, requests, options).start();
    }

    /**
     * @summary Hands every request to the queue of the group with the signal of the group.
     *
     * @returns The result of the group.
     */
    private start(): Promise<unknown> {
        const { signal, timeout, onProgress: _progress, ...limits } = this.options;
        const signals = [this.controller.signal, signal, timeout ? AbortSignal.timeout(timeout) : null];
        const own = signals.filter((item) => item instanceof AbortSignal);
        // The signal of the group alone needs no AbortSignal.any
        const group = own.length > 1 ? AbortSignal.any(own) : this.controller.signal;
        const limited = limits.limit || limits.rate;
        const queue = new Queue();
        const requests = Object.values(this.requests);

        return new Promise((resolve) => {
            this.resolve = resolve;

            if (requests.length === 0) {
                this.last();
            }

            requests.forEach((request, index) => {
                // Without limit and rate a request starts at once, not through the queue of the group
                const sent = limited ? queue.hold(limits, null, () => request.signal(group)) : request.signal(group);

                void Promise.resolve(sent).then((result) => this.settle(index, result));
            });
        });
    }

    /**
     * @summary Keeps the result of one request and ends the group when this result decides it.
     *
     * @param index - The place of the request in the group.
     * @param result - Its result.
     */
    private settle(index: number, result: Result<unknown>): void {
        const { total } = this;

        this.results[index] = result;
        this.done += 1;

        // The requests cancelled after the group has its result do not count
        if (this.done > total) {
            return;
        }

        this.options.onProgress?.(this.done, total);

        const won = this.mode === 'race' || (this.mode === 'any' && !result.error);
        const lost = this.mode === 'all' && result.error;

        if (won) {
            this.finish(result);
        } else if (lost) {
            this.finish({ data: null, error: result.error });
        } else if (this.done === total) {
            this.last();
        }
    }

    /**
     * @summary Ends the group once every request has ended without deciding it earlier.
     */
    private last(): void {
        if (this.mode === 'allSettled') {
            this.finish(this.shape(this.results));
        } else if (this.mode === 'all') {
            this.finish({ data: this.shape(this.results.map((result) => result.data)), error: null });
        } else {
            const cause = this.results.map((result) => result.error);
            const failure = { status: 0, response: null, data: null, cause };

            this.finish({ data: null, error: new HttpError('No request of the group succeeded', failure) });
        }
    }

    /**
     * @summary Resolves the group and cancels the requests still running or waiting, when there are any.
     *
     * @param value - The result of the group.
     */
    private finish(value: unknown): void {
        // Every request has ended: there is nothing to cancel, and an abort would build an AbortError for nothing
        if (this.done < this.total) {
            this.controller.abort();
        }

        this.done = Infinity;
        this.resolve(value);
    }

    /**
     * @summary Puts the values of the group in the shape of the requests: a tuple for an array, the same keys for an
     * object.
     *
     * @param values - The values in the order of the requests.
     * @returns The values in that shape.
     */
    private shape(values: unknown[]): unknown {
        const keys = Object.keys(this.requests);

        return Array.isArray(this.requests)
            ? values
            : Object.fromEntries(keys.map((key, index) => [key, values[index]]));
    }
}
