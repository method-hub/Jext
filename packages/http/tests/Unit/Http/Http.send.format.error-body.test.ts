import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import Http from '@Http/Http';
import Kit from '@Http/Root/Kit';
import JsonParser from '@Http/Parsers/JsonParser';
import TextParser from '@Http/Parsers/TextParser';

describe('Http.send should still detect the error body by Content-Type', () => {
    beforeEach(() => {
        vi.spyOn(globalThis, 'fetch').mockResolvedValue(
            new Response('{"message":"Not found"}', { status: 404, headers: { 'Content-Type': 'application/json' } })
        );
    });

    it('when the server answers an error status and text is chosen', async () => {
        const http = new Http(
            new Kit([
                { decoder: new JsonParser(), rank: 10, formats: ['json'] },
                { decoder: new TextParser(), rank: 20, formats: ['text'] },
            ])
        );

        const { error } = await http.send<string, { message: string }>(
            'https://api.example.com/x',
            {},
            { format: 'text' }
        );

        expect(error?.status).toBe(404);
        expect(error?.data).toEqual({ message: 'Not found' });
    });

    afterEach(() => vi.restoreAllMocks());
});
