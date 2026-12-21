import { afterEach, beforeEach, describe, expect, it, vi, type MockInstance } from 'vitest';
import Http from '@Http/Http';
import Kit from '@Http/Root/Kit';
import TextParser from '@Http/Parsers/TextParser';

describe('Http.extend should prefix relative URLs with the base URL', () => {
    let fetch: MockInstance;

    beforeEach(() => {
        fetch = vi.spyOn(globalThis, 'fetch').mockImplementation(() => Promise.resolve(new Response('ok')));
    });

    it('when a request is made through the new client', async () => {
        const http = new Http(new Kit([{ decoder: new TextParser(), rank: 0 }]));
        const api = http.extend({ baseUrl: 'https://api.example.com/v2' });
        const request = api.get<string>('/users').query({ page: 2 });

        await request;

        expect(fetch).toHaveBeenCalledWith('https://api.example.com/v2/users?page=2', expect.anything());
    });

    afterEach(() => vi.restoreAllMocks());
});
