import { afterEach, beforeEach, describe, expect, it, vi, type MockInstance } from 'vitest';
import Http from '@Http/Http';
import Kit from '@Http/Root/Kit';
import TextParser from '@Http/Parsers/TextParser';

describe('Http.post should send the body from the options object', () => {
    let fetch: MockInstance;

    beforeEach(() => {
        fetch = vi.spyOn(globalThis, 'fetch').mockImplementation(() => Promise.resolve(new Response('ok')));
    });

    it('when body is passed as an option', async () => {
        const http = new Http(new Kit([{ decoder: new TextParser(), rank: 0 }]));

        await http.post<string>('/api/users', { body: { name: 'Alice' } });

        const [, init] = fetch.mock.calls[0] as [string, RequestInit];

        expect(init.body).toBe('{"name":"Alice"}');
        expect(new Headers(init.headers).get('Content-Type')).toBe('application/json');
    });

    afterEach(() => vi.restoreAllMocks());
});
