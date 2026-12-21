import type { Outgoing } from '@Http/Contract/Hooks';
import type { Transport } from '@Http/Contract/Transport';

/**
 * @summary Sends one attempt of a request through a transport, with a timeout when the request has one.
 *
 * @description The client gives the transport: `fetch`, or the one of the progress plugin for a request with a
 * progress listener. Resolves with the `Response`, whatever its status, and rejects when the attempt got none. The
 * timer of the timeout joins the caller's signal, or else the signal of a `Request` object, instead of replacing it.
 * Repeating failed attempts is the job of the retry plugin (`Retrying`), which sends each attempt through here.
 */
export default class Delivery {
    /**
     * @summary Sends one attempt, aborted after `timeout` ms when it is set.
     *
     * @description With a timeout the attempt rejects with the reason of its signal as soon as the signal aborts, even
     * when the transport does not listen to it (a `fetch` of the app that never settles): the timeout always ends the
     * attempt.
     * @param request - The URL (or a `Request`) and its settings.
     * @param timeout - The time the attempt may take in ms; `0` or none means no limit.
     * @param transport - Sends the attempt.
     * @returns The response of the attempt.
     * @see tests/Unit/Delivery/Delivery
     */
    public static send({ url, init }: Outgoing, timeout: number | undefined, transport: Transport): Promise<Response> {
        // Without a timeout the transport answers for the attempt, and the settings reach it unchanged
        if (!timeout) {
            return transport.send(url, init);
        }

        // The signal of a Request object cancels it as well: the timer joins it instead of replacing it
        const signal = Delivery.signal(init.signal ?? (url instanceof Request ? url.signal : null), timeout);
        const sending = transport.send(url, { ...init, signal });

        // A fetch of the app may ignore the signal: the attempt still ends when the signal aborts, with its reason (a
        // TimeoutError or the caller's), as fetch rejects. The signal of a timeout always fires, so the listener goes too
        const aborted = new Promise<never>((_resolve, reject) => {
            // eslint-disable-next-line @typescript-eslint/prefer-promise-reject-errors
            signal.addEventListener('abort', () => reject(signal.reason), { once: true });
        });

        return Promise.race([sending, aborted]);
    }

    /**
     * @summary The `name` of an error from any realm: `instanceof` fails for a `DOMException` made by another one.
     *
     * @param error - Anything thrown or rejected.
     * @returns The `name` of the error, `undefined` when it has none: callers compare it with a known name.
     */
    public static errorName(error: unknown): unknown {
        return (error as { name?: unknown } | null)?.name;
    }

    /**
     * @summary Joins the caller's signal with a timer that aborts the attempt after `timeout` ms.
     *
     * @param signal - The caller's signal, `null` when there is none.
     * @param timeout - The time one attempt may take in ms.
     * @returns The signal of the attempt.
     */
    private static signal(signal: AbortSignal | null, timeout: number): AbortSignal {
        const timer = AbortSignal.timeout(timeout);

        return signal ? AbortSignal.any([signal, timer]) : timer;
    }
}
