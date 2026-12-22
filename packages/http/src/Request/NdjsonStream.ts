import type { NdjsonRequest } from '@Http/Contract/StreamRequest';
import type { NdjsonOptions } from '@Http/Contract/StreamOptions';
import type { Payload } from '@Http/Contract/Payload';
import type { HeadersInput } from '@Http/Contract/HeadersInput';
import type { Query } from '@Http/Contract/Query';
import type Feed from '@Http/Delivery/Feed';
import StreamInit from '@Http/Request/StreamInit';

/**
 * @summary The stream object returned by `http.ndjson()`: an async iterable of the values of an NDJSON response.
 *
 * @description Nothing is sent until `for await` starts; every `for await` opens its own connection, so a prepared
 * stream can be read again. Every chain method returns a new stream and leaves this one as it was. The request asks
 * for `application/x-ndjson` unless its headers set `Accept`.
 *
 * @template T - The type of one line.
 * @see tests/Unit/Request/NdjsonStream
 */
export default class NdjsonStream<T = unknown> implements NdjsonRequest<T> {
    private readonly feed: Pick<Feed, 'read'>;
    private readonly url: string;
    private readonly options: NdjsonOptions;

    constructor(feed: Pick<Feed, 'read'>, url: string, options: NdjsonOptions = {}) {
        this.feed = feed;
        this.url = url;
        this.options = options;
    }

    /** @inheritDoc */
    public method(method: 'GET' | 'POST'): NdjsonStream<T> {
        return this.with({ method });
    }

    /** @inheritDoc */
    public headers(headers: HeadersInput): NdjsonStream<T> {
        return this.with({ headers: StreamInit.headers(this.options.headers, headers) });
    }

    /** @inheritDoc */
    public query(query: Query): NdjsonStream<T> {
        return this.with({ query: { ...this.options.query, ...query } });
    }

    /** @inheritDoc */
    public body(body: Payload): NdjsonStream<T> {
        return this.with({ body });
    }

    /** @inheritDoc */
    public signal(signal: AbortSignal): NdjsonStream<T> {
        return this.with({ signal });
    }

    /**
     * @summary Opens the connection; this is what `for await` calls.
     *
     * @description A stream that cannot be built (a body that cannot be serialized to JSON, a body on a GET)
     * throws an `HttpError` with status `0` from the first `next()`.
     *
     * @returns The iterator of the values of one connection.
     * @see tests/Unit/Request/NdjsonStream
     */
    public [Symbol.asyncIterator](): AsyncIterator<T> {
        let init: RequestInit;

        try {
            init = StreamInit.init(this.options, 'application/x-ndjson');
        } catch (cause: unknown) {
            return StreamInit.failed<T>(cause);
        }

        const url = StreamInit.target(this.url, this.options);
        const values = this.feed.read<T>(url, init);

        return values[Symbol.asyncIterator]();
    }

    /**
     * @summary Copies this stream with some options replaced; this stream does not change.
     *
     * @param options - The options to set.
     * @returns The new stream.
     */
    private with(options: NdjsonOptions): NdjsonStream<T> {
        return new NdjsonStream<T>(this.feed, this.url, { ...this.options, ...options });
    }
}
