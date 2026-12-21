import { afterEach, beforeEach, describe, expect, it, vi, type MockInstance } from 'vitest';
import Http from '@Http/Http';
import Kit from '@Http/Root/Kit';
import TextParser from '@Http/Parsers/TextParser';
import { retry } from '@metapraxis/jext-http/retry';

describe('Http.extend should apply its retries to every request', () => {
    let fetch: MockInstance;

    beforeEach(() => {
        fetch = vi
            .spyOn(globalThis, 'fetch')
            .mockImplementationOnce(() => Promise.resolve(new Response(null, { status: 503 })))
            .mockImplementation(() => Promise.resolve(new Response('ok')));
    });

    it('when the first attempt is answered with 503', async () => {
        const http = new Http(new Kit([{ decoder: new TextParser(), rank: 0 }], [retry]));
        const api = http.extend({ retry: { limit: 1, delay: 0 } });

        const result = await api.get<string>('/users');

        expect(result).toEqual({ data: 'ok', error: null, response: expect.any(Response) as Response });
        expect(fetch).toHaveBeenCalledTimes(2);
    });

    afterEach(() => vi.restoreAllMocks());
});
