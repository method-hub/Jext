import type { DeliveryOptions } from '@Http/Contract/DeliveryOptions';
import type { Outgoing } from '@Http/Contract/Hooks';
import type { Transport } from '@Http/Contract/Transport';
import RetryPolicy from '@Http/Delivery/RetryPolicy';

/**
 * @summary The state of one attempt: the policy of the request, the timeout and the number of the attempt.
 */
interface Attempt {
    /** Sends the attempt: `fetch` or `XMLHttpRequest`. */
    transport: Transport;
    /** Decides whether a failed attempt is repeated. */
    policy: RetryPolicy;
    /** The time one attempt may take in ms; `0` means no limit. */
    timeout: number;
    /** The number of the attempt, from 1. */
    number: number;
}

/**
 * @summary Sends each attempt through a transport with a timeout and repeats failed attempts by the retry policy.
 *
 * @description The client gives the transport: `fetch`, or the one of the progress plugin for a request with a
 * progress listener, so every attempt reports its progress from zero. Resolves
 * with the last `Response`, whatever its status, and rejects with the last error when no attempt got a response.
 * The caller's `signal` cancels the current attempt and the wait between attempts. A `Request` object is cloned
 * for every attempt, so its body can be sent again; the original keeps a copy of a streamed body until the last
 * attempt. A request whose body is a `ReadableStream` is sent once: the stream cannot be read again.
 */
export default class Delivery {
    /**
     * @summary Sends the request, repeating it while the retry policy allows.
     *
     * @param request - The URL (or a `Request`) and its settings; the signal of the settings, or else the signal of the
     * `Request`, cancels the attempts and the waits.
     * @param options - The timeout and the retries.
     * @param transport - Sends each attempt.
     * @returns The response of the last attempt.
     * @see tests/Unit/Delivery/Delivery
     */
    public static send({ url, init }: Outgoing, options: DeliveryOptions, transport: Transport): Promise<Response> {
        // One attempt without a timer: the transport answers for it, with no policy to build
        if (!options.retry && !options.timeout) {
            return transport.send(url, init);
        }

        const request = url instanceof Request ? url : null;
        const method = init.method ?? request?.method ?? 'GET';
        // A streamed body is read by the first attempt and cannot be sent again: the request is not repeated
        const policy = new RetryPolicy(init.body instanceof ReadableStream ? 0 : options.retry, method);
        // The signal of a Request object cancels it as well: the timer of an attempt joins it instead of replacing it
        const settings = { ...init, signal: init.signal ?? request?.signal };

        return Delivery.attempt(url, settings, { transport, policy, timeout: options.timeout ?? 0, number: 1 });
    }

    /**
     * @summary Sends one attempt and, when the policy allows, waits and sends the next one.
     *
     * @param url - The resource URL or a `Request`.
     * @param init - The settings of the request.
     * @param state - The transport, the policy, the timeout and the number of this attempt.
     * @returns The response of the last attempt.
     */
    private static async attempt(url: string | Request, init: RequestInit, state: Attempt): Promise<Response> {
        const { transport, policy, timeout, number } = state;
        let response: Response | null = null;

        try {
            // Each attempt reads its own copy of a Request: a body read by one attempt cannot be sent again
            response = await transport.send(
                url instanceof Request ? url.clone() : url,
                timeout > 0 ? { ...init, signal: Delivery.signal(init.signal ?? null, timeout) } : init
            );
        } catch (error: unknown) {
            // The caller aborted: whatever the reason is (a string too), the request is not repeated
            if (init.signal?.aborted || !policy.recovers(number, error)) {
                throw error;
            }
        }

        // No response here means the transport rejected and the policy lets the attempt repeat
        if (response && !policy.retries(number, response)) {
            return response;
        }

        await response?.body?.cancel();
        await Delivery.sleep(policy.wait(number, response), init.signal ?? null);

        return Delivery.attempt(url, init, { ...state, number: number + 1 });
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

    /**
     * @summary Waits between attempts; the caller's signal ends the wait with its reason.
     *
     * @param ms - The wait in ms.
     * @param signal - The caller's signal, `null` when there is none.
     * @returns A promise that resolves after the wait.
     */
    private static sleep(ms: number, signal: AbortSignal | null): Promise<void> {
        return new Promise<void>((resolve, reject) => {
            if (signal?.aborted) {
                reject(Delivery.reason(signal));

                return;
            }

            const abort = (): void => {
                clearTimeout(timer);
                reject(Delivery.reason(signal));
            };
            const timer = setTimeout(() => {
                signal?.removeEventListener('abort', abort);
                resolve();
            }, ms);

            signal?.addEventListener('abort', abort, { once: true });
        });
    }

    /**
     * @summary The error an aborted wait rejects with: the reason of the signal, or an `AbortError`.
     *
     * @param signal - The aborted signal.
     * @returns The error.
     */
    private static reason(signal: AbortSignal | null): Error {
        const reason: unknown = signal?.reason;

        // Not instanceof Error: a reason made by AbortSignal.timeout() may come from another realm
        return typeof reason === 'object' && reason !== null
            ? (reason as Error)
            : new DOMException('The operation was aborted', 'AbortError');
    }
}
