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

        return undeclared && JsonParser.sniff(response);
    }

    /**
     * @summary Parses the body as JSON.
     *
     * @param response - The accepted response.
     * @returns The parsed body.
     * @see tests/Unit/Parsers/JsonParser
     */
    public wrap(response: Response): Promise<T> {
        return response.json() as Promise<T>;
    }

    /**
     * @summary Tries to read a copy of a response without Content-Type as JSON.
     *
     * @param response - The response.
     * @returns `true` when its body is JSON.
     */
    private static async sniff(response: Response): Promise<boolean> {
        try {
            await response.clone().json();

            return true;
        } catch {
            return false;
        }
    }
}
