import { describe, expect, it } from 'vitest';
import XmlParser from '@Http/Parsers/XmlParser';

describe('XmlParser.wrap should reject a document that is not well-formed', () => {
    it.each([
        ['an unclosed tag', '<x>\n    <y>\n</x>'],
        ['a mismatched closing tag', '<user><name>Alice</user>'],
        ['text that is not XML', 'not xml at all <'],
    ])('when the body has %s', async (_case, body) => {
        const parser = new XmlParser<unknown>();

        const parsing = parser.wrap(new Response(body));

        await expect(parsing).rejects.toHaveProperty('name', 'SyntaxError');
    });
});
