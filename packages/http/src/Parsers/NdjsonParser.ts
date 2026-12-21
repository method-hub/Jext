import type { Decoder } from '@Http/Contract/Decoder';
import type { Data } from '@Http/Contract/Data';
import HttpError from '@Http/Error/HttpError';

const NDJSON_TYPES = [
    'application/x-ndjson',
    'application/ndjson',
    'application/jsonlines',
    'application/x-jsonlines',
    'application/jsonl',
];

/**
 * @summary Decoder for newline-delimited JSON (NDJSON, JSON Lines).
 *
 * @description Parses every non-empty line as a separate JSON value and returns them as an array (`wrap()`), or
 * gives them one by one while the response arrives (`values()`, for `http.ndjson()`).
 *
 * @template T - The type of one parsed line.
 */
export default class NdjsonParser<T> implements Decoder<T[]> {
    public readonly requiresContentType = true;

    /**
     * @summary Accepts `application/x-ndjson`, `application/ndjson`, `application/jsonlines`,
     * `application/x-jsonlines` and `application/jsonl`.
     *
     * @param data - The response with its Content-Type and Content-Disposition already read.
     * @returns `true` when this decoder handles the response.
     * @see tests/Unit/Parsers/NdjsonParser
     */
    public parse({ contentType }: Data): boolean {
        return NDJSON_TYPES.some((type) => contentType.startsWith(type));
    }

    /**
     * @summary Parses every non-empty line as one JSON value.
     *
     * @param response - The accepted response.
     * @returns The values in the order of the lines.
     * @see tests/Unit/Parsers/NdjsonParser
     */
    public async wrap(response: Response): Promise<T[]> {
        const text = await response.text();

        return text
            .split(/\r?\n/)
            .filter((line) => line.trim() !== '')
            .map((line) => JSON.parse(line) as T);
    }

    /**
     * @summary Gives the values of the lines one by one while the body arrives.
     *
     * @description A line is parsed once its line break has arrived; the last line may end without one.
     *
     * @param response - The response; a response without a body has no values.
     * @returns The values in the order of the lines.
     * @throws {HttpError} When a line is not JSON.
     * @see tests/Unit/Parsers/NdjsonParser
     */
    public async *values(response: Response): AsyncGenerator<T, void, undefined> {
        if (response.body === null) {
            return;
        }

        const reader = response.body.getReader();
        const decoder = new TextDecoder();
        let buffer = '';
        let done = false;

        try {
            while (!done) {
                const chunk = await reader.read();

                ({ done } = chunk);
                const lines = (buffer + decoder.decode(chunk.value, { stream: !done })).split('\n');

                // The last element is the unfinished line, or an empty string after a line break
                buffer = lines.pop() ?? '';
                yield* NdjsonParser.parsed<T>(done ? [...lines, buffer] : lines, response);
            }
        } finally {
            // A loop that ends early (break, return, a thrown error) closes the body instead of leaving it locked
            reader.cancel().catch(() => null);
        }
    }

    /**
     * @summary Parses the complete lines of one chunk one by one, skipping blank lines.
     *
     * @param lines - The complete lines.
     * @param response - The response, for the error.
     * @returns The values in the order of the lines.
     * @throws {HttpError} When a line is not JSON.
     */
    private static *parsed<U>(lines: string[], response: Response): Generator<U, void, undefined> {
        for (const line of lines) {
            if (line.trim() !== '') {
                yield NdjsonParser.line<U>(line, response);
            }
        }
    }

    /**
     * @summary Parses one line; JSON allows the `\r` of a CRLF line end as whitespace.
     *
     * @param line - The line.
     * @param response - The response, for the error.
     * @returns The value.
     * @throws {HttpError} When the line is not JSON.
     */
    private static line<U>(line: string, response: Response): U {
        try {
            return JSON.parse(line) as U;
        } catch (cause: unknown) {
            const failure = { status: response.status, response, data: null, cause };

            throw new HttpError('The NDJSON line could not be decoded', failure);
        }
    }
}
