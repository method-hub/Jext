import { afterEach, beforeEach, describe, expect, it, vi, type MockInstance } from 'vitest';
import Http from '@Http/Http';
import Kit from '@Http/Root/Kit';
import { dedupe } from '@metapraxis/jext-http/dedupe';
import TextParser from '@Http/Parsers/TextParser';

describe('Http.get should send every request', () => {
    let fetch: MockInstance;

    beforeEach(() => {
        fetch = vi
            .spyOn(globalThis, 'fetch')
            .mockImplementation(() => new Promise((resolve) => setTimeout(() => resolve(new Response('ok')), 5)));
    });

    it('when identical requests are in flight without dedupe', async () => {
        const http = new Http(new Kit([{ decoder: new TextParser(), rank: 0 }])).extend({ use: [dedupe] });

        await Promise.all([
            http.get<string>('https://api.example.com/users'),
            http.get<string>('https://api.example.com/users'),
        ]);

        expect(fetch).toHaveBeenCalledTimes(2);
    });

    afterEach(() => vi.restoreAllMocks());
});
