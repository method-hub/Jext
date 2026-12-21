import type { Result } from '@Http/Contract/Result';
import type { GroupMode, GroupOptions, Grouped, Requests } from '@Http/Contract/Group';
import HttpError from '@Http/Error/HttpError';
import FluentRequest from '@Http/Request/FluentRequest';
import Queue from '@Http/Delivery/Queue';
import Delivery from '@Http/Delivery/Delivery';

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
    private readonly requests: Grouped[];
    private readonly keys?: string[];
    private readonly options: GroupOptions;
    private readonly results: Array<Result<unknown>> = [];
    private readonly total: number;
    private readonly controller = new AbortController();
    private resolve: (value: unknown) => void = () => void 0;
    private done = 0;
    private next = 0;

    /**
     * @summary Prepares one group.
     *
     * @param mode - How the group ends.
     * @param requests - The requests, as an array or an object.
     * @param options - The limits, the signal, the timeout and the progress of the group.
     */
    constructor(mode: GroupMode, requests: Requests, options: GroupOptions = {}) {
        this.mode = mode;
        this.requests = Object.values(requests);
        this.keys = Array.isArray(requests) ? void 0 : Object.keys(requests);
        this.options = options;
        this.total = this.requests.length;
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
     * @summary Starts up to the configured number of workers with the shared signal and rate limit.
     *
     * @returns The result of the group.
     */
    private start(): Promise<unknown> {
        const { signal, timeout, rate, limit } = this.options;
        const signals = [this.controller.signal, signal, timeout ? AbortSignal.timeout(timeout) : null];
        const own = signals.filter((item) => item instanceof AbortSignal);
        // The signal of the group alone needs no AbortSignal.any
        const group = own.length > 1 ? AbortSignal.any(own) : this.controller.signal;
        const queue = rate ? new Queue() : null;

        return new Promise((resolve) => {
            this.resolve = resolve;

            if (this.total === 0) {
                this.last();
            }

            const count = Math.min(limit || this.total, this.total);

            for (let index = 0; index < count; index++) {
                void this.work(queue, group);
            }
        });
    }

    /**
     * @summary Takes the next request after the previous one settles, until the group has its result.
     *
     * @param queue - The rate limiter, when configured.
     * @param group - The signal shared by the group.
     * @returns When this worker has finished.
     */
    private async work(queue: Queue | null, group: AbortSignal): Promise<void> {
        while (this.next < this.total && this.done < this.total) {
            const index = this.next;
            const request = this.requests[index];
            const send = (): PromiseLike<Result<unknown>> =>
                request instanceof FluentRequest ? request.dispatch(group) : request.signal(group);
            let result: Result<unknown>;

            this.next += 1;

            try {
                result = await (queue ? queue.hold(this.options, group, send) : send());
            } catch (cause: unknown) {
                result = { data: null, error: Group.failure(cause) };
            }

            this.settle(index, result);
        }
    }

    /**
     * @summary The error of a request that threw instead of returning a result: a request cancelled while it waited
     * for the rate says what `send()` says of a request cancelled on its way.
     *
     * @param cause - What the request threw.
     * @returns The error.
     */
    private static failure(cause: unknown): HttpError {
        const timedOut = Delivery.errorName(cause) === 'TimeoutError';
        const message = timedOut ? 'The request timed out' : 'The request got no response';

        return new HttpError(message, { status: 0, response: null, data: null, cause });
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
        return this.keys ? Object.fromEntries(this.keys.map((key, index) => [key, values[index]])) : values;
    }
}
