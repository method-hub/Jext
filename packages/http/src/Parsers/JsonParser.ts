import type { Decoder } from '@Http/Contract/Decoder';
import type { Data } from '@Http/Contract/Data';

/**
 * @summary Decoder for JSON content types.
 *
 * @description Detects JSON by the Content-Type header. Only when the header is missing does it try to parse
 * the body, so a declared type such as `text/plain` or `text/csv` is never read as JSON.
 *
 * @template T - The type of the parsed JSON.
 */
export default class JsonParser<T> implements Decoder<T> {
    private readonly utf8 = new TextDecoder();

    /** The bodies read on trial by `parse()`, kept for `wrap()` so a body is never parsed twice. */
    private readonly sniffed = new WeakMap<Response, unknown>();

    /**
     * @summary Accepts `application/json` and `+json` types, with or without parameters; without a Content-Type, a
     * body that parses as JSON.
     *
     * @param data - The response with its Content-Type and Content-Disposition already read.
     * @returns `true` when this decoder handles the response.
     * @see tests/Unit/Parsers/JsonParser
     */
    public parse({ response, contentType }: Data): boolean | Promise<boolean> {
        // The whole media type before its parameters: application/jsonl and application/jsonlines are JSON Lines
        const json = /^application\/json\s*(?:;|$)|\+json\s*(?:;|$)/u.test(contentType);

        if (json) {
            return true;
        }

        // Only a response that declares no type is read on trial: a declared text/plain or text/csv is never JSON
        const undeclared = contentType === '';

        return undeclared && this.sniff(response);
    }

    /**
     * @summary Reads the bytes once when JSON is the last candidate.
     *
     * @param response - An untyped response.
     * @returns Parsed JSON, the original bytes on a syntax error, or null for an empty body.
     */
    public async readUntyped(response: Response): Promise<unknown> {
        const bytes = await response.arrayBuffer();

        if (!bytes.byteLength) {
            return null;
        }

        try {
            return JSON.parse(this.utf8.decode(bytes));
        } catch {
            return bytes;
        }
    }

    /**
     * @summary Parses the body as JSON, or gives the body `parse()` already parsed on trial.
     *
     * @param response - The accepted response.
     * @returns The parsed body.
     * @see tests/Unit/Parsers/JsonParser
     */
    public wrap(response: Response): Promise<T> {
        if (!this.sniffed.has(response)) {
            return response.json() as Promise<T>;
        }

        const data = this.sniffed.get(response) as T;

        this.sniffed.delete(response);
        // The body was read from a copy: the unread original would hold its bytes for as long as the response lives
        void response.body?.cancel();

        return Promise.resolve(data);
    }

    /**
     * @summary Tries to read a copy of a response without Content-Type as JSON and keeps what it parsed for `wrap()`.
     *
     * @description The copy leaves the response unread, so a body that is not JSON still goes on to the next decoder.
     *
     * @param response - The response.
     * @returns `true` when its body is JSON.
     */
    private async sniff(response: Response): Promise<boolean> {
        try {
            this.sniffed.set(response, JSON.parse(await response.clone().text()));

            return true;
        } catch {
            return false;
        }
    }
}
