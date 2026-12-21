import { afterEach, beforeEach, describe, expect, it, vi, type MockInstance } from 'vitest';
import Http from '@Http/Http';
import Kit from '@Http/Root/Kit';
import TextParser from '@Http/Parsers/TextParser';

describe('Http.extend should not repeat the request', () => {
    let fetch: MockInstance;

    beforeEach(() => {
        fetch = vi
            .spyOn(globalThis, 'fetch')
            .mockImplementationOnce(() => Promise.resolve(new Response(null, { status: 503 })))
            .mockImplementation(() => Promise.resolve(new Response('ok')));
    });

    it('when the request turns retries off with retry(0)', async () => {
        const http = new Http(new Kit([{ decoder: new TextParser(), rank: 0 }]));
        const api = http.extend({ retry: { limit: 2, delay: 0 } });
        const request = api.get<string>('/users').retry(0);

        const { error } = await request;

        expect(error?.status).toBe(503);
        expect(fetch).toHaveBeenCalledTimes(1);
    });

    afterEach(() => vi.restoreAllMocks());
});
