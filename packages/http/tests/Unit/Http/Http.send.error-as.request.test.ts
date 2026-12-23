import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import Http from '@Http/Http';
import Kit from '@Http/Root/Kit';
import JsonParser from '@Http/Parsers/JsonParser';
import TextParser from '@Http/Parsers/TextParser';

describe('Http.send should decode an error body with the format of errorAs', () => {
    let kit: Kit;

    beforeEach(() => {
        kit = new Kit([
            { decoder: new JsonParser(), rank: 10, formats: ['json'] },
            { decoder: new TextParser(), rank: 120, formats: ['text'] },
        ]);
        vi.spyOn(globalThis, 'fetch').mockResolvedValue(
            new Response('{"message":"Not found"}', { status: 404, headers: { 'Content-Type': 'text/plain' } })
        );
    });

    it('when the request sets errorAs and the server sends JSON as text/plain', async () => {
        const http = new Http(kit);

        const { error } = await http.send<unknown>('https://api.example.com/x', {}, { errorAs: 'json' });

        expect(error?.data).toEqual({ message: 'Not found' });
    });

    afterEach(() => vi.restoreAllMocks());
});
