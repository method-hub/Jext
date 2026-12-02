import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import Http from '@Http/Http';
import Kit from '@Http/Root/Kit';
import JsonParser from '@Http/Parsers/JsonParser';
import TextParser from '@Http/Parsers/TextParser';

describe('Http.send should decode the body with the chosen format', () => {
    beforeEach(() => {
        vi.spyOn(globalThis, 'fetch').mockResolvedValue(
            new Response('{"id":1}', { headers: { 'Content-Type': 'text/plain' } })
        );
    });

    it('when a format is given and Content-Type names another one', async () => {
        const http = new Http(
            new Kit([
                { decoder: new JsonParser(), rank: 10, formats: ['json'] },
                { decoder: new TextParser(), rank: 20, formats: ['text'] },
            ])
        );

        const result = await http.send<{ id: number }>('https://api.example.com/users/1', {}, { format: 'json' });

        expect(result).toEqual({ data: { id: 1 }, error: null, response: expect.any(Response) as Response });
    });

    afterEach(() => vi.restoreAllMocks());
});
