import { afterEach, beforeEach, describe, expect, it, vi, type MockInstance } from 'vitest';
import Delivery from '@Http/Delivery/Delivery';
import FetchTransport from '@Http/Transport/FetchTransport';

describe('Delivery.send should resolve with the last response', () => {
    let fetch: MockInstance;

    beforeEach(() => {
        fetch = vi
            .spyOn(globalThis, 'fetch')
            .mockImplementation(() => Promise.resolve(new Response(null, { status: 503 })));
    });

    it('when every attempt is answered with 503', async () => {
        const response = await Delivery.send(
            { url: 'https://api.example.com/users', init: {} },
            { retry: { limit: 2, delay: 0 } },
            new FetchTransport()
        );

        expect(response.status).toBe(503);
        expect(fetch).toHaveBeenCalledTimes(3);
    });

    afterEach(() => vi.restoreAllMocks());
});
