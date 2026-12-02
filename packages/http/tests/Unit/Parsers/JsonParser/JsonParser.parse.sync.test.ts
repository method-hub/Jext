import { describe, expect, it } from 'vitest';
import JsonParser from '@Http/Parsers/JsonParser';

describe('JsonParser.parse should answer at once, without a promise to wait for', () => {
    it.each<[string, boolean]>([
        ['application/json', true],
        ['application/problem+json', true],
        ['text/plain', false],
    ])('when Content-Type is %s', (contentType, expected) => {
        const response = new Response('{"id":1}', { headers: { 'Content-Type': contentType } });
        const parser = new JsonParser<{ id: number }>();

        const accepted = parser.parse({ response, contentType, disposition: '' });

        expect(accepted).toBe(expected);
    });
});
