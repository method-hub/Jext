import type { Decoder } from '@Http/Contract/Decoder';
import type { Data } from '@Http/Contract/Data';

/**
 * @summary Decoder for text-based content types.
 *
 * @description Catch-all for text/* and common application text formats. Without plugins it also reads the text
 * formats the plugins decode (XML, NDJSON, url-encoded forms), so the core returns them as a string; a plugin's
 * decoder comes earlier in the chain and wins once it is installed.
 */
export default class TextParser implements Decoder<string> {
    public readonly requiresContentType = true;

    /**
     * @summary Accepts `text/*`, JavaScript, SQL, XML, NDJSON and url-encoded forms.
     *
     * @param data - The response with its Content-Type and Content-Disposition already read.
     * @returns `true` when this decoder handles the response.
     * @see tests/Unit/Parsers/TextParser
     */
    public parse({ contentType }: Data): boolean {
        return (
            contentType.startsWith('text/') ||
            contentType.includes('application/javascript') ||
            contentType.includes('application/x-javascript') ||
            contentType.includes('application/sql') ||
            contentType.includes('xml') ||
            contentType.includes('ndjson') ||
            contentType.includes('jsonl') ||
            contentType.startsWith('application/x-www-form-urlencoded')
        );
    }

    /**
     * @summary Reads the body as text.
     *
     * @param response - The accepted response.
     * @returns The body as a string.
     * @see tests/Unit/Parsers/TextParser
     */
    public wrap(response: Response): Promise<string> {
        return response.text();
    }
}
