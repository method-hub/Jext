import { afterEach, beforeEach, describe, expect, it, vi, type MockInstance } from 'vitest';
import Http from '@Http/Http';
import Kit from '@Http/Root/Kit';
import TextParser from '@Http/Parsers/TextParser';
import { retry } from '@metapraxis/jext-http/retry';

describe('Http.send should return the HttpError of the last attempt', () => {
    let fetch: MockInstance;

    beforeEach(() => {
        fetch = vi
            .spyOn(globalThis, 'fetch')
            .mockImplementation(() =>
                Promise.resolve(new Response('busy', { status: 503, statusText: 'Service Unavailable' }))
            );
    });

    it('when every attempt is answered with 503', async () => {
        const http = new Http(new Kit([{ decoder: new TextParser(), rank: 0 }], [retry]));

        const { error } = await http.send<string, string>(
            'https://api.example.com/x',
            {},
            { retry: { limit: 2, delay: 0 } }
        );

        expect(error?.status).toBe(503);
        expect(error?.message).toBe('503 Service Unavailable');
        expect(error?.data).toBe('busy');
        expect(fetch).toHaveBeenCalledTimes(3);
    });

    afterEach(() => vi.restoreAllMocks());
});
