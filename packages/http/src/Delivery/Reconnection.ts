import type { EventCursor } from '@Http/Contract/EventCursor';
import type { HeadersInput } from '@Http/Contract/HeadersInput';
import type { Reconnect } from '@Http/Contract/Reconnect';
import HeaderFields from '@Http/Request/HeaderFields';

const DELAY = 1000;
// The longest wait a timer can hold: a longer one fires at once
const LONGEST = 2_147_483_647;

/**
 * @summary The reconnect state of one stream of `http.sse()`: the last event id, the wait and the count of
 * reconnects in a row.
 *
 * @description The parser of each connection writes the last event id and `retry` into `cursor`, even from a
 * block without `data:`; `headers()` sends the id as `Last-Event-ID` and `wait()` waits as long as `retry` says.
 * `seen()` is called for every event and resets the count; `wait()` counts a reconnect and sleeps before it.
 */
export default class Reconnection {
    /** The last event id and `retry` of the stream, shared by the parsers of all its connections. */
    public readonly cursor: EventCursor = { id: '', retry: null };
    private readonly retries: number;
    private readonly delay: number;
    private failures = 0;

    constructor(reconnect: Reconnect | undefined) {
        const options = typeof reconnect === 'number' ? { retries: reconnect } : (reconnect ?? { retries: 0 });

        this.retries = Math.max(0, options.retries ?? Infinity);
        this.delay = options.delay ?? DELAY;
    }

    /**
     * @summary Resets the count of reconnects in a row: an event arrived, so the connection works.
     *
     * @see tests/Unit/Delivery/Reconnection
     */
    public seen(): void {
        this.failures = 0;
    }

    /**
     * @summary The headers of the next connection: `Last-Event-ID` added when the server has sent an id.
     *
     * @param headers - The headers of the stream.
     * @returns The headers of the next connection as a plain object, where `undefined` marks a removed header.
     * @see tests/Unit/Delivery/Reconnection
     */
    public headers(headers: HeadersInput | undefined): HeadersInit {
        const next = HeaderFields.record(headers);

        if (this.cursor.id !== '') {
            next['last-event-id'] = this.cursor.id;
        }

        return next as HeadersInit;
    }

    /**
     * @summary Whether one more reconnect is allowed: not when the wait, from `retry:` too, is longer than a timer
     * holds (about 24.8 days), instead of reconnecting at once.
     *
     * @returns `true` while the count of reconnects in a row is under the limit and the wait fits a timer.
     * @see tests/Unit/Delivery/Reconnection
     */
    public allows(): boolean {
        return this.failures < this.retries && (this.cursor.retry ?? this.delay) <= LONGEST;
    }

    /**
     * @summary Counts a reconnect and waits before it; resolves with `false` when the signal aborts the wait.
     *
     * @param signal - The caller's signal, `null` when there is none.
     * @returns `true` after the wait, `false` when the signal aborted it.
     * @see tests/Unit/Delivery/Reconnection
     */
    public wait(signal: AbortSignal | null): Promise<boolean> {
        this.failures += 1;

        return new Promise<boolean>((resolve) => {
            const abort = (): void => {
                clearTimeout(timer);
                resolve(false);
            };
            const timer = setTimeout(() => {
                signal?.removeEventListener('abort', abort);
                resolve(true);
            }, this.cursor.retry ?? this.delay);

            // A signal aborts once: its listener needs no `once`, and an aborted one would never call it
            if (signal?.aborted) {
                abort();
            } else {
                signal?.addEventListener('abort', abort);
            }
        });
    }
}
