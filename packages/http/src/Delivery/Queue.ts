import type { Outgoing } from '@Http/Contract/Hooks';
import type { QueueOptions } from '@Http/Contract/QueueOptions';
import type { SendOptions } from '@Http/Contract/SendOptions';
import type { Run, Sharing } from '@Http/Contract/Sharing';

/**
 * @summary Holds back the requests of one client: no more than `limit` in flight, no more than `rate.count` started
 * in `rate.per` ms.
 *
 * @description The queue wraps `run`, the step that reaches the network, so a response from the cache or a request
 * shared by dedupe never waits for a place, whatever the order of the plugins. A request holds its place until its
 * response arrives (the headers, not the body), or until it fails. A request whose signal aborts while it waits leaves
 * the queue with the reason of the signal. Requests start in the order they came.
 */
export default class Queue implements Sharing {
    private readonly inner: Sharing | null;
    private readonly waiting: Array<() => void> = [];
    private readonly starts: number[] = [];
    private active = 0;
    // One timer for the whole queue: the requests held back by the rate wait for the same moment
    private timer: ReturnType<typeof setTimeout> | null = null;

    /**
     * @summary Creates the queue of one client.
     *
     * @param next - The sharing of another plugin a request goes through after this one, `null` when there is none.
     */
    constructor(next: Sharing | null = null) {
        this.inner = next;
    }

    /**
     * @summary Passes the request on with `run` wrapped, so it waits for a place before it reaches the network.
     *
     * @param request - The URL (or a `Request`) and the settings of the request.
     * @param options - The delivery options; `queue` holds the limits.
     * @param run - Sends the request with these settings.
     * @returns The response.
     * @see tests/Unit/Delivery/Queue
     */
    public share(request: Outgoing, options: SendOptions, run: Run): Promise<Response> {
        const { queue } = options as SendOptions & { queue?: QueueOptions };
        // Without limits the request goes on as it is: no copy of the options, no wrapped run
        const rest: SendOptions = queue ? ({ ...options, queue: void 0 } as SendOptions) : options;
        // With a rate, every retry of the request waits for the rate too (`pace`): an attempt is a request to the server
        const send: Run = queue
            ? (init, settings) => {
                  const paced = queue.rate ? { ...settings, pace: () => this.pace(queue, init.signal) } : settings;

                  return this.hold(queue, init.signal, () => run(init, paced));
              }
            : run;

        return this.inner ? this.inner.share(request, rest, send) : send(request.init, rest);
    }

    /** @inheritDoc */
    public clear(): void {
        this.inner?.clear();
    }

    /**
     * @summary Runs a task once a place is free and gives the place back when the task ends.
     *
     * @description A group of requests (`http.all()` and the others) holds its own requests back with it too.
     *
     * @template R - What the task resolves with.
     * @param queue - The limits.
     * @param signal - The signal of the request: an abort ends the wait.
     * @param task - Sends the request.
     * @returns What the task resolves with.
     * @see tests/Unit/Delivery/Queue
     */
    public async hold<R>(
        queue: QueueOptions,
        signal: AbortSignal | null | undefined,
        task: () => PromiseLike<R>
    ): Promise<R> {
        // A free place without a rate to keep: the request starts at once, without waiting a turn of the queue
        const free = this.waiting.length === 0 && this.active < (queue.limit ?? Infinity) && !queue.rate;

        if (free) {
            signal?.throwIfAborted();
            this.active += 1;
        } else if (!(await this.enter(queue, signal))) {
            // A request whose signal aborted while it waited leaves with the reason of the signal, as fetch does
            signal?.throwIfAborted();
        }

        try {
            return await task();
        } finally {
            this.active -= 1;
            this.pump(queue);
        }
    }

    /**
     * @summary Waits until the rate lets one more request start, and counts its start; the limit is not touched.
     *
     * @description A repeated attempt of a request that already holds its place in the queue calls this before it is
     * sent, so the starts of retries count against `rate` like the first ones.
     * @param queue - The limits; only `rate` is read.
     * @param signal - Ends the wait with its reason when it aborts.
     * @returns Resolves when the attempt may start.
     * @throws The reason of the signal when it aborts.
     * @see tests/Unit/Delivery/Queue
     */
    public async pace({ rate }: QueueOptions, signal: AbortSignal | null | undefined): Promise<void> {
        for (;;) {
            signal?.throwIfAborted();
            const now = Date.now();

            while (rate && this.starts.length > 0 && now - this.starts[0] >= rate.per) {
                this.starts.shift();
            }

            if (!rate || this.starts.length < rate.count) {
                this.starts.push(now);

                return;
            }

            // The oldest start leaves the window first: wait for it, then look again
            await Queue.sleep(this.starts[0] + rate.per - now, signal);
        }
    }

    /**
     * @summary Puts the request at the end of the queue and waits until it may start or its signal aborts.
     *
     * @param queue - The limits.
     * @param signal - The signal of the request.
     * @returns `true` when the request may start, `false` when its signal aborted and it left the queue.
     * @throws {unknown} The reason of the signal when it is aborted already.
     */
    private enter(queue: QueueOptions, signal: AbortSignal | null | undefined): Promise<boolean> {
        return new Promise<boolean>((resolve) => {
            // A throw here rejects the promise: an aborted request does not wait at all
            signal?.throwIfAborted();

            const start = (): void => {
                signal?.removeEventListener('abort', leave);
                resolve(true);
            };
            const leave = (): void => {
                this.waiting.splice(this.waiting.indexOf(start), 1);
                resolve(false);
            };

            signal?.addEventListener('abort', leave, { once: true });
            this.waiting.push(start);
            this.pump(queue);
        });
    }

    /**
     * @summary Starts the waiting requests from the first one while the limits allow; when only the rate holds the
     * first one back, tries again once the oldest start leaves the window.
     *
     * @param queue - The limits.
     */
    private pump({ limit = Infinity, rate }: QueueOptions): void {
        // The clock is read only for a rate
        const now = rate ? Date.now() : 0;

        // Starts older than the window no longer count
        while (rate && this.starts.length > 0 && now - this.starts[0] >= rate.per) {
            this.starts.shift();
        }

        while (this.waiting.length > 0 && this.active < limit) {
            const delay = rate && this.starts.length >= rate.count ? this.starts[0] + rate.per - now : 0;

            if (delay > 0) {
                this.timer ??= setTimeout(() => {
                    this.timer = null;
                    this.pump({ limit, rate });
                }, delay);

                return;
            }

            this.active += 1;

            if (rate) {
                this.starts.push(now);
            }

            this.waiting.shift()?.();
        }
    }

    /**
     * @summary Waits for some time, or less when the signal aborts.
     *
     * @param ms - The wait in ms.
     * @param signal - Ends the wait early when it aborts.
     * @returns Resolves when the time is over or the signal aborted.
     */
    private static sleep(ms: number, signal: AbortSignal | null | undefined): Promise<void> {
        return new Promise<void>((resolve) => {
            const done = (): void => {
                clearTimeout(timer);
                signal?.removeEventListener('abort', done);
                resolve();
            };
            const timer = setTimeout(done, ms);

            signal?.addEventListener('abort', done, { once: true });
        });
    }
}
