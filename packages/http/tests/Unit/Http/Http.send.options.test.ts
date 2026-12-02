import { afterEach, beforeEach, describe, expect, it, vi, type MockInstance } from 'vitest';
import Http from '@Http/Http';
import Kit from '@Http/Root/Kit';
import TextParser from '@Http/Parsers/TextParser';

describe('Http.send should pass the url and the request options to fetch', () => {
    let fetch: MockInstance;

    beforeEach(() => {
        fetch = vi.spyOn(globalThis, 'fetch').mockResolvedValue(new Response('ok'));
    });

    it('when options are given', async () => {
        const http = new Http(new Kit([{ decoder: new TextParser(), rank: 0 }]));

        await http.send('https://api.example.com/items', { method: 'POST', body: 'payload' });

        expect(fetch).toHaveBeenCalledWith('https://api.example.com/items', { method: 'POST', body: 'payload' });
    });

    afterEach(() => vi.restoreAllMocks());
});
