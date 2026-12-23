import { afterEach, beforeEach, describe, expect, it, vi, type MockInstance } from 'vitest';
import Http from '@Http/Http';
import Kit from '@Http/Root/Kit';
import TextParser from '@Http/Parsers/TextParser';

describe('Http.delete should send the body from the options object', () => {
    let fetch: MockInstance;

    beforeEach(() => {
        fetch = vi.spyOn(globalThis, 'fetch').mockImplementation(() => Promise.resolve(new Response('ok')));
    });

    it('when body is passed as an option', async () => {
        const http = new Http(new Kit([{ decoder: new TextParser(), rank: 0 }]));

        await http.delete<string>('/api/account', { body: { password: 'secret' } });

        const [, init] = fetch.mock.calls[0] as [string, RequestInit];

        expect(init.method).toBe('DELETE');
        expect(init.body).toBe('{"password":"secret"}');
        expect(new Headers(init.headers).get('Content-Type')).toBe('application/json');
    });

    afterEach(() => vi.restoreAllMocks());
});
