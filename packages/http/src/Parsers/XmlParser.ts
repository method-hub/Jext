import { XMLParser, XMLValidator } from 'fast-xml-parser';
import type { Decoder } from '@Http/Contract/Decoder';
import type { Data } from '@Http/Contract/Data';

/**
 * @summary Decoder for XML content types.
 *
 * @description Uses `fast-xml-parser` to parse the XML response body into a plain object.
 *
 * @template T - The type of the parsed document.
 */
export default class XmlParser<T> implements Decoder<T> {
    public readonly requiresContentType = true;

    /**
     * @summary Accepts `application/xml`, `text/xml`, `application/soap+xml` and any `+xml` type (SVG, XHTML).
     *
     * @param data - The response with its Content-Type and Content-Disposition already read.
     * @returns `true` when this decoder handles the response.
     * @see tests/Unit/Parsers/XmlParser
     */
    public parse({ contentType }: Data): boolean {
        return (
            /\b\+xml\b/.test(contentType) ||
            contentType.startsWith('application/xml') ||
            contentType.startsWith('text/xml') ||
            contentType.includes('image/svg+xml') ||
            contentType.includes('application/xhtml+xml') ||
            contentType.startsWith('application/soap+xml')
        );
    }

    /**
     * @summary Parses the body with `fast-xml-parser` into a plain object, after checking that it is well-formed.
     *
     * @description A document with an unclosed or mismatched tag is not decoded half-way: it throws, so the request
     * ends with an `HttpError` with the status of the response, as a broken JSON body does. An empty body stays an
     * empty object.
     * @param response - The accepted response.
     * @returns The parsed document.
     * @throws {SyntaxError} When the document is not well-formed XML, with the line of the first problem.
     * @see tests/Unit/Parsers/XmlParser
     */
    public async wrap(response: Response): Promise<T> {
        const xmlText = await response.text();
        const check = xmlText.trim() ? XMLValidator.validate(xmlText) : true;

        if (check !== true) {
            throw new SyntaxError(`${check.err.msg} (line ${check.err.line})`);
        }

        return new XMLParser().parse(xmlText) as T;
    }
}
