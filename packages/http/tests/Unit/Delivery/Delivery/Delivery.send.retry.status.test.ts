import { afterEach, beforeEach, describe, expect, it, vi, type MockInstance } from 'vitest';
import Delivery from '@Http/Delivery/Delivery';
import FetchTransport from '@Http/Transport/FetchTransport';

describe('Delivery.send should repeat the request until a response is not retried', () => {
    let fetch: MockInstance;

    beforeEach(() => {
        fetch = vi
            .spyOn(globalThis, 'fetch')
            .mockResolvedValueOnce(new Response(null, { status: 503 }))
            .mockResolvedValueOnce(new Response(null, { status: 502 }))
            .mockResolvedValueOnce(new Response('ok'));
    });

    it('when the server answers 503 and 502 before 200', async () => {
        const response = await Delivery.send(
            { url: 'https://api.example.com/users', init: {} },
            { retry: { limit: 2, delay: 0 } },
            new FetchTransport()
        );

        expect(response.status).toBe(200);
        expect(fetch).toHaveBeenCalledTimes(3);
    });

    afterEach(() => vi.restoreAllMocks());
});
