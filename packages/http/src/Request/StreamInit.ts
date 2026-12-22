import type { NdjsonOptions } from '@Http/Contract/StreamOptions';
import HttpError from '@Http/Error/HttpError';
import Encoder from '@Http/Request/Encoder';
import QueryString from '@Http/Request/QueryString';

/**
 * @summary What the stream objects of `http.sse()` and `http.ndjson()` share: how their settings become one
 * request.
 */
export default class StreamInit {
    /**
     * @summary Adds headers over the headers a stream already has; a header set again replaces the earlier value.
     *
     * @param current - The headers of the stream.
     * @param added - The headers to add.
     * @returns The merged headers.
     *
     * @see tests/Unit/Request/StreamInit
     */
    public static headers(current: HeadersInit | undefined, added: HeadersInit): Headers {
        const merged = new Headers(current);

        new Headers(added).forEach((value, name) => merged.set(name, value));

        return merged;
    }

    /**
     * @summary Appends the query parameters to the URL.
     *
     * @param url - The URL of the stream.
     * @param options - The settings of the stream.
     * @returns The URL to open.
     *
     * @see tests/Unit/Request/StreamInit
     */
    public static target(url: string, options: NdjsonOptions): string {
        return options.query ? QueryString.append(url, options.query) : url;
    }

    /**
     * @summary Builds the `RequestInit`: method, headers with the `Accept` of the stream, the encoded body, signal.
     *
     * @param options - The settings of the stream.
     * @param accept - The media type the stream asks for, unless the headers set `Accept`.
     * @returns The settings for `fetch`.
     * @throws {TypeError} When a GET stream has a body.
     *
     * @see tests/Unit/Request/StreamInit
     */
    public static init(options: NdjsonOptions, accept: string): RequestInit {
        const headers = new Headers(options.headers);
        const { body, contentType } = Encoder.encode(options.body ?? null);
        const method = options.method ?? (body === null ? 'GET' : 'POST');

        if (method === 'GET' && body !== null) {
            throw new TypeError('A GET stream cannot have a body');
        }

        if (contentType && !headers.has('Content-Type')) {
            headers.set('Content-Type', contentType);
        }

        if (!headers.has('Accept')) {
            headers.set('Accept', accept);
        }

        const init: RequestInit = { method, headers, body, signal: options.signal ?? null };

        // fetch sends a streamed body only with duplex 'half' (Node, Chromium); lib.dom does not type it yet
        return body instanceof ReadableStream ? Object.assign(init, { duplex: 'half' }) : init;
    }

    /**
     * @summary An iterator whose first `next()` rejects with an `HttpError` with status `0`.
     *
     * @param cause - Why the stream could not be built.
     * @returns The failing iterator.
     *
     * @see tests/Unit/Request/StreamInit
     */
    public static failed<U>(cause: unknown): AsyncIterator<U> {
        const error = new HttpError('The request could not be built', { status: 0, response: null, data: null, cause });

        return { next: () => Promise.reject(error) };
    }
}
