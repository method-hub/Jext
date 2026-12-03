import type { Kernel } from '@Http/Contract/Kernel';
import type { ServerEvent } from '@Http/Contract/ServerEvent';
import type { StreamSettings, Streamer } from '@Http/Contract/Streamer';
import HttpError from '@Http/Error/HttpError';
import Reconnection from '@Http/Delivery/Reconnection';
import SseParser from '@Http/Parsers/SseParser';

/**
 * @summary One stream of `http.sse()` while it is read: where it goes, how and its reconnect state.
 */
interface Listening {
    /** The URL of the stream with its query parameters. */
    url: string;
    /** The request; its signal closes the stream. */
    init: RequestInit;
    /** Whether `data` of every event is parsed as JSON. */
    json: boolean;
    /** The reconnect state: how many attempts are left and the last event id. */
    reconnection: Reconnection;
}

/**
 * @summary Reads a stream of server events through a client and reconnects it (the sse plugin).
 *
 * @description What `for await` over `http.sse()` runs. Each connection goes through the client, so its
 * `baseUrl`, headers and hooks apply, and gets `Last-Event-ID` once the server has sent an id. A 204 or the end of
 * the stream ends the loop, and so does an abort, without an error. An error status, a response that is not
 * `text/event-stream`, data that is not JSON after `.json()`, a failed hook, and a drop that may not be reconnected
 * throw an `HttpError`.
 */
export default class Subscription implements Streamer {
    private readonly kernel: Kernel;

    constructor(kernel: Kernel) {
        this.kernel = kernel;
    }

    /**
     * @summary Opens a stream of server events and yields its events, reconnecting while `settings` allow.
     *
     * @param url - The resource URL.
     * @param init - The request; its signal closes the stream.
     * @param settings - How to reconnect and whether `data` is JSON.
     * @returns The events, one connection after another.
     */
    public async *stream<T = string>(
        url: string,
        init: RequestInit,
        settings: StreamSettings = {}
    ): AsyncGenerator<ServerEvent<T>, void, undefined> {
        const reconnection = new Reconnection(settings.reconnect);
        const stream = { url, init, json: settings.json === true, reconnection };
        let open = true;

        while (open) {
            open = yield* this.connection<T>(stream);
            open = open && (await reconnection.wait(init.signal ?? null));
        }
    }

    /**
     * @summary Reads one connection; returns `true` when it dropped and may be opened again.
     *
     * @param stream - The stream being read.
     * @returns `true` when the connection dropped and may be opened again, `false` when the stream ended.
     */
    private async *connection<T>(stream: Listening): AsyncGenerator<ServerEvent<T>, boolean, undefined> {
        const { init, reconnection } = stream;
        const caller = init.signal ?? null;
        const controller = new AbortController();
        const signal = caller ? AbortSignal.any([caller, controller.signal]) : controller.signal;
        let response: Response | null = null;

        try {
            response = await this.open(stream.url, { ...init, headers: reconnection.headers(init.headers), signal });

            if (response === null) {
                return false; // 204: the server has no events for this stream and asks not to reconnect
            }

            for await (const event of new SseParser().events(response.body, reconnection.cursor)) {
                reconnection.seen();
                yield Subscription.event<T>(event, stream.json, response);
            }

            return false;
        } catch (cause: unknown) {
            if (caller?.aborted) {
                return false;
            }

            if (cause instanceof HttpError || !reconnection.allows()) {
                throw Subscription.interrupted(cause, response);
            }

            return true;
        } finally {
            // Closes the connection when the loop ends early: break, return or a thrown error
            controller.abort();
        }
    }

    /**
     * @summary Sends one connection of a stream; resolves with its response, or `null` for a 204.
     *
     * @param url - The URL of the stream.
     * @param init - The request of this connection, with `Last-Event-ID` and its own signal.
     * @returns The response, or `null` for a 204.
     */
    private async open(url: string, init: RequestInit): Promise<Response | null> {
        const response = await this.kernel.exchange(url, init);

        if (response.status === 204) {
            return null;
        }

        if (!response.ok) {
            throw await this.kernel.failure(response);
        }

        const type = (response.headers.get('Content-Type') ?? '').toLowerCase();
        const stream = SseParser.accepts(type);

        if (!stream) {
            await response.body?.cancel();
            throw new HttpError('The response is not an event stream', {
                status: response.status,
                response,
                data: null,
            });
        }

        return response;
    }

    /**
     * @summary Parses `data` of the event as JSON when the stream asked for it.
     *
     * @param event - The event as the parser gave it.
     * @param json - Whether to parse `data`.
     * @param response - The response of the connection, for the error.
     * @returns The event with `data` parsed or as it was.
     */
    private static event<T>(event: ServerEvent, json: boolean, response: Response): ServerEvent<T> {
        if (!json) {
            return event as unknown as ServerEvent<T>;
        }

        try {
            return { ...event, data: JSON.parse(event.data) as T };
        } catch (cause: unknown) {
            const failure = { status: response.status, response, data: null, cause };

            throw new HttpError('The event data could not be decoded', failure);
        }
    }

    /**
     * @summary Turns what stopped a connection into the error the `for await` throws.
     *
     * @param cause - What was thrown.
     * @param response - The response of the connection, `null` when none arrived.
     * @returns The `HttpError` to throw.
     */
    private static interrupted(cause: unknown, response: Response | null): HttpError {
        if (cause instanceof HttpError) {
            return cause;
        }

        return response === null
            ? new HttpError('The request got no response', { status: 0, response: null, data: null, cause })
            : new HttpError('The event stream was interrupted', {
                  status: response.status,
                  response,
                  data: null,
                  cause,
              });
    }
}
