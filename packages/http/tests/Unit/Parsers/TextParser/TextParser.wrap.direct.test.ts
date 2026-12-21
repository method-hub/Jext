import { describe, expect, it } from 'vitest';
import TextParser from '@Http/Parsers/TextParser';

describe('TextParser.wrap should return the promise of response.text() as it is', () => {
    it('when the body is read', () => {
        const response = new Response('hello', { headers: { 'Content-Type': 'text/plain' } });
        const pending = Promise.resolve('hello');

        response.text = (): Promise<string> => pending;
        const parser = new TextParser();

        const text = parser.wrap(response);

        expect(text).toBe(pending);
    });
});
