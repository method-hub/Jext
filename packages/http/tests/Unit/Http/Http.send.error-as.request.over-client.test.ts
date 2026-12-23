import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import Http from '@Http/Http';
import Kit from '@Http/Root/Kit';
import JsonParser from '@Http/Parsers/JsonParser';
import TextParser from '@Http/Parsers/TextParser';

describe('Http.send should prefer the errorAs of the request', () => {
    let kit: Kit;

    beforeEach(() => {
        kit = new Kit([
            { decoder: new JsonParser(), rank: 10, formats: ['json'] },
            { decoder: new TextParser(), rank: 120, formats: ['text'] },
        ]);
        vi.spyOn(globalThis, 'fetch').mockResolvedValue(
            new Response('{"message":"Not found"}', { status: 404, headers: { 'Content-Type': 'application/json' } })
        );
    });

    it('when the client sets another format', async () => {
        const http = new Http(kit, { errorAs: 'json' });

        const { error } = await http.send<unknown>('https://api.example.com/x', {}, { errorAs: 'text' });

        expect(error?.data).toBe('{"message":"Not found"}');
    });

    afterEach(() => vi.restoreAllMocks());
});
