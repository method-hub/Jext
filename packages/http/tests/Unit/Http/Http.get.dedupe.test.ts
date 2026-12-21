import { afterEach, beforeEach, describe, expect, it, vi, type MockInstance } from 'vitest';
import Http from '@Http/Http';
import Kit from '@Http/Root/Kit';
import { dedupe } from '@metapraxis/jext-http/dedupe';
import TextParser from '@Http/Parsers/TextParser';

describe('Http.get should send one request and give both callers the data', () => {
    let fetch: MockInstance;

    beforeEach(() => {
        fetch = vi
            .spyOn(globalThis, 'fetch')
            .mockImplementation(() => new Promise((resolve) => setTimeout(() => resolve(new Response('ok')), 5)));
    });

    it('when two identical requests with dedupe are in flight at once', async () => {
        const http = new Http(new Kit([{ decoder: new TextParser(), rank: 0 }])).extend({ use: [dedupe] });

        const results = await Promise.all([
            http.get<string>('https://api.example.com/users').dedupe(),
            http.get<string>('https://api.example.com/users').dedupe(),
        ]);

        expect(results).toEqual([
            { data: 'ok', error: null, response: expect.any(Response) as Response },
            { data: 'ok', error: null, response: expect.any(Response) as Response },
        ]);
        expect(fetch).toHaveBeenCalledTimes(1);
    });

    afterEach(() => vi.restoreAllMocks());
});
