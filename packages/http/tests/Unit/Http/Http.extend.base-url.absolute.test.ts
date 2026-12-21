import { afterEach, beforeEach, describe, expect, it, vi, type MockInstance } from 'vitest';
import Http from '@Http/Http';
import Kit from '@Http/Root/Kit';
import TextParser from '@Http/Parsers/TextParser';

describe('Http.extend should not prefix an absolute URL', () => {
    let fetch: MockInstance;

    beforeEach(() => {
        fetch = vi.spyOn(globalThis, 'fetch').mockImplementation(() => Promise.resolve(new Response('ok')));
    });

    it('when a request names another host', async () => {
        const http = new Http(new Kit([{ decoder: new TextParser(), rank: 0 }]));
        const api = http.extend({ baseUrl: 'https://api.example.com/v2' });

        await api.get<string>('https://cdn.example.com/logo.svg');

        expect(fetch).toHaveBeenCalledWith('https://cdn.example.com/logo.svg', expect.anything());
    });

    afterEach(() => vi.restoreAllMocks());
});
