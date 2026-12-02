import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import Http from '@Http/Http';
import Kit from '@Http/Root/Kit';
import JsonParser from '@Http/Parsers/JsonParser';
import TextParser from '@Http/Parsers/TextParser';

describe('Http.send should return an error instead of the data', () => {
    beforeEach(() => {
        vi.spyOn(globalThis, 'fetch').mockResolvedValue(
            new Response('<html></html>', { headers: { 'Content-Type': 'text/html' } })
        );
    });

    it('when the body cannot be decoded in the chosen format', async () => {
        const http = new Http(
            new Kit([
                { decoder: new JsonParser(), rank: 10, formats: ['json'] },
                { decoder: new TextParser(), rank: 20, formats: ['text'] },
            ])
        );

        const { data, error } = await http.send<unknown>('https://api.example.com/page', {}, { format: 'json' });

        expect(data).toBeNull();
        expect(error?.message).toBe('The response body could not be decoded');
        expect(error?.status).toBe(200);
        expect(error?.cause).toHaveProperty('name', 'SyntaxError');
    });

    afterEach(() => vi.restoreAllMocks());
});
