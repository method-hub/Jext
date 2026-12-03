import type { Outgoing } from '@Http/Contract/Hooks';
import type { Retry } from '@Http/Contract/RetryOptions';
import type { Transport } from '@Http/Contract/Transport';
import RetryPolicy from '@Http/Delivery/RetryPolicy';

/**
 * @summary What every attempt of one request shares.
 */
interface Plan {
    /** The resource URL or a `Request`. */
    url: string | Request;
    /** The settings of the request; their signal cancels the attempts and the waits. */
    init: RequestInit;
    /** Decides whether a failed attempt is repeated and how long to wait. */
    policy: RetryPolicy;
    /** Sends an attempt, with its timeout. */
    transport: Transport;
}

/**
 * @summary Sends a request and repeats its failed attempts by the retry policy (the retry plugin).
 *
 * @description Each attempt goes through the transport the client gives, which adds the timeout of an attempt, so
 * every repeat gets the full time again. Resolves with the last `Response`, whatever its status, and rejects with the
 * last error when no attempt got a response. The caller's `signal` cancels the current attempt and the wait between
 * attempts, and an aborted request is never repeated, whatever the reason of the abort. A `Request` object is cloned
 * for every attempt, so its body can be sent again; the original keeps a copy of a streamed body until the last
 * attempt. A request whose body is a `ReadableStream` is sent once: the stream cannot be read again.
 */
export default class Retrying {
    /**
     * @summary Sends the request, repeating it while the retry policy allows.
     *
     * @param request - The URL (or a `Request`) and its settings; the signal of the settings, or else the signal of the
     * `Request`, cancels the attempts and the waits.
     * @param retry - How failed attempts are repeated.
     * @param transport - Sends each attempt, with its timeout.
     * @returns The response of the last attempt.
     * @see tests/Unit/Delivery/Retrying
     */
    public static send({ url, init }: Outgoing, retry: Retry, transport: Transport): Promise<Response> {
        const request = url instanceof Request ? url : null;
        const method = init.method ?? request?.method ?? 'GET';
        // A streamed body is read by the first attempt and cannot be sent again: the request is not repeated
        const policy = new RetryPolicy(init.body instanceof ReadableStream ? 0 : retry, method);
        // The signal of a Request object cancels it as well: the waits listen to it too
        const settings = { ...init, signal: init.signal ?? request?.signal };

        return Retrying.attempt({ url, init: settings, policy, transport }, 1);
    }

    /**
     * @summary Sends one attempt and, when the policy allows, waits and sends the next one.
     *
     * @param plan - The request, its policy and its transport.
     * @param number - The number of this attempt, from 1.
     * @returns The response of the last attempt.
     */
    private static async attempt(plan: Plan, number: number): Promise<Response> {
        const { url, init, policy, transport } = plan;
        let response: Response | null = null;

        try {
            // Each attempt reads its own copy of a Request: a body read by one attempt cannot be sent again
            response = await transport.send(url instanceof Request ? url.clone() : url, init);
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
        await Retrying.sleep(policy.wait(number, response), init.signal ?? null);

        return Retrying.attempt(plan, number + 1);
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
            const abort = (): void => {
                clearTimeout(timer);
                reject(Retrying.reason(signal));
            };
            const timer = setTimeout(() => {
                signal?.removeEventListener('abort', abort);
                resolve();
            }, ms);

            // A signal aborts once: its listener needs no `once`, and an aborted one would never call it
            if (signal?.aborted) {
                abort();
            } else {
                signal?.addEventListener('abort', abort);
            }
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
