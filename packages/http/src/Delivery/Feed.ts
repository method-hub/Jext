import type { Kernel } from '@Http/Contract/Kernel';
import HttpError from '@Http/Error/HttpError';
import NdjsonParser from '@Http/Parsers/NdjsonParser';

/**
 * @summary Reads an NDJSON response through a client, one value per line, while it arrives (the ndjson plugin).
 *
 * @description What `for await` over `http.ndjson()` runs. The connection goes through the client, so its
 * `baseUrl`, headers and hooks apply. The end of the body ends the loop, and so does an abort, without an error. An
 * error status, a line that is not JSON, a failed hook and a dropped connection throw an `HttpError`. A dropped
 * connection is not opened again: NDJSON has no id to resume from.
 */
export default class Feed {
    private readonly kernel: Kernel;

    constructor(kernel: Kernel) {
        this.kernel = kernel;
    }

    /**
     * @summary Opens the stream and yields the value of every line.
     *
     * @param url - The URL of the stream with its query parameters.
     * @param init - The request; its signal closes the stream.
     * @returns The values, read with `for await`.
     * @see tests/Unit/Delivery/Feed
     */
    public async *read<T>(url: string, init: RequestInit): AsyncGenerator<T, void, undefined> {
        const caller = init.signal ?? null;
        const controller = new AbortController();
        const signal = caller ? AbortSignal.any([caller, controller.signal]) : controller.signal;
        let response: Response | null = null;

        try {
            response = await this.kernel.exchange(url, { ...init, signal });

            if (!response.ok) {
                throw await this.kernel.failure(response);
            }

            yield* new NdjsonParser<T>().values(response);
        } catch (cause: unknown) {
            if (caller?.aborted) {
                return;
            }

            throw Feed.interrupted(cause, response);
        } finally {
            // Closes the connection when the loop ends early: break, return or a thrown error
            controller.abort();
        }
    }

    /**
     * @summary Turns what stopped the stream into the error the `for await` throws.
     *
     * @param cause - What was thrown.
     * @param response - The response, `null` when none arrived.
     * @returns The `HttpError` to throw.
     */
    private static interrupted(cause: unknown, response: Response | null): HttpError {
        if (cause instanceof HttpError) {
            return cause;
        }

        return response === null
            ? new HttpError('The request got no response', { status: 0, response: null, data: null, cause })
            : new HttpError('The NDJSON stream was interrupted', {
                  status: response.status,
                  response,
                  data: null,
                  cause,
              });
    }
}
