import { afterEach, beforeEach, describe, expect, it, vi, type MockInstance } from 'vitest';
import Retrying from '@Http/Delivery/Retrying';
import FetchTransport from '@Http/Transport/FetchTransport';

describe('Retrying.send should take the method from a Request object', () => {
    let fetch: MockInstance;

    beforeEach(() => {
        fetch = vi
            .spyOn(globalThis, 'fetch')
            .mockImplementation(() => Promise.resolve(new Response(null, { status: 503 })));
    });

    it('when a POST Request is given without init.method', async () => {
        const request = new Request('https://api.example.com/orders', { method: 'POST' });

        await Retrying.send({ url: request, init: {} }, { limit: 2, delay: 0 }, new FetchTransport());

        expect(fetch).toHaveBeenCalledTimes(1);
    });

    afterEach(() => vi.restoreAllMocks());
});
