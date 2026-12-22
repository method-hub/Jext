import type { StreamRequest } from '@Http/Contract/StreamRequest';
import type { StreamOptions } from '@Http/Contract/StreamOptions';
import type { Streamer } from '@Http/Contract/Streamer';
import type { ServerEvent } from '@Http/Contract/ServerEvent';
import type { Payload } from '@Http/Contract/Payload';
import type { HeadersInput } from '@Http/Contract/HeadersInput';
import type { Query } from '@Http/Contract/Query';
import type { Reconnect } from '@Http/Contract/Reconnect';
import StreamInit from '@Http/Request/StreamInit';

/**
 * @summary The stream object returned by `http.sse()`: an async iterable of server events.
 *
 * @description Nothing is sent until `for await` starts; every `for await` opens its own connection, so a prepared
 * stream can be read again. Every chain method returns a new stream and leaves this one as it was. The request goes
 * through `fetch`, not `EventSource`, so it can be a POST with a body and carry any header.
 *
 * @template T - The type of `data` of each event: a string, or the type given to `.json()`.
 * @see tests/Unit/Request/EventStream
 */
export default class EventStream<T = string> implements StreamRequest<T> {
    private readonly streamer: Streamer;
    private readonly url: string;
    private readonly options: StreamOptions;

    constructor(streamer: Streamer, url: string, options: StreamOptions = {}) {
        this.streamer = streamer;
        this.url = url;
        this.options = options;
    }

    /** @inheritDoc */
    public method(method: 'GET' | 'POST'): EventStream<T> {
        return this.with({ method });
    }

    /** @inheritDoc */
    public headers(headers: HeadersInput): EventStream<T> {
        return this.with({ headers: StreamInit.headers(this.options.headers, headers) });
    }

    /** @inheritDoc */
    public query(query: Query): EventStream<T> {
        return this.with({ query: { ...this.options.query, ...query } });
    }

    /** @inheritDoc */
    public body(body: Payload): EventStream<T> {
        return this.with({ body });
    }

    /** @inheritDoc */
    public signal(signal: AbortSignal): EventStream<T> {
        return this.with({ signal });
    }

    /** @inheritDoc */
    public reconnect(reconnect: Reconnect = {}): EventStream<T> {
        return this.with({ reconnect });
    }

    /** @inheritDoc */
    public json<U = unknown>(): EventStream<U> {
        return this.with<U>({ json: true });
    }

    /**
     * @summary Opens the connection; this is what `for await` calls.
     *
     * @description A stream that cannot be built (a body that cannot be serialized to JSON, a body on a GET)
     * throws an `HttpError` with status `0` from the first `next()`.
     *
     * @returns The iterator of the events of one connection.
     * @see tests/Unit/Request/EventStream
     */
    public [Symbol.asyncIterator](): AsyncIterator<ServerEvent<T>> {
        let init: RequestInit;

        try {
            init = StreamInit.init(this.options, 'text/event-stream');
        } catch (cause: unknown) {
            return StreamInit.failed<ServerEvent<T>>(cause);
        }

        const { reconnect, json } = this.options;
        const url = StreamInit.target(this.url, this.options);

        const events = this.streamer.stream<T>(url, init, { reconnect, json });

        return events[Symbol.asyncIterator]();
    }

    /**
     * @summary Copies this stream with some options replaced; this stream does not change.
     *
     * @param options - The options to set.
     * @returns The new stream.
     */
    private with<U = T>(options: StreamOptions): EventStream<U> {
        return new EventStream<U>(this.streamer, this.url, { ...this.options, ...options });
    }
}
