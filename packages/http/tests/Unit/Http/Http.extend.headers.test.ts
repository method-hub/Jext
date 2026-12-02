import { afterEach, beforeEach, describe, expect, it, vi, type MockInstance } from 'vitest';
import Http from '@Http/Http';
import Kit from '@Http/Root/Kit';
import TextParser from '@Http/Parsers/TextParser';

describe('Http.extend should send its headers under the headers of the request', () => {
    let fetch: MockInstance;

    beforeEach(() => {
        fetch = vi.spyOn(globalThis, 'fetch').mockImplementation(() => Promise.resolve(new Response('ok')));
    });

    it('when the request sets one header again', async () => {
        const http = new Http(new Kit([{ decoder: new TextParser(), rank: 0 }]));
        const api = http.extend({ headers: { Authorization: 'Bearer t', 'X-Lang': 'en' } });
        const request = api.get<string>('/users').headers({ 'X-Lang': 'ru' });

        await request;

        const [[, init]] = fetch.mock.calls as Array<[string, RequestInit]>;
        const headers = new Headers(init.headers);

        expect(headers.get('Authorization')).toBe('Bearer t');
        expect(headers.get('X-Lang')).toBe('ru');
    });

    afterEach(() => vi.restoreAllMocks());
});
