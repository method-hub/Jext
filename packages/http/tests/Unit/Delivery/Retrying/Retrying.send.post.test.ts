import { afterEach, beforeEach, describe, expect, it, vi, type MockInstance } from 'vitest';
import Retrying from '@Http/Delivery/Retrying';
import FetchTransport from '@Http/Transport/FetchTransport';

describe('Retrying.send should not repeat a POST', () => {
    let fetch: MockInstance;

    beforeEach(() => {
        fetch = vi
            .spyOn(globalThis, 'fetch')
            .mockImplementation(() => Promise.resolve(new Response(null, { status: 503 })));
    });

    it('when the server answers 503 and retries are on', async () => {
        const init = { method: 'POST', body: '{}' };

        const response = await Retrying.send(
            { url: 'https://api.example.com/orders', init },
            { limit: 2, delay: 0 },
            new FetchTransport()
        );

        expect(response.status).toBe(503);
        expect(fetch).toHaveBeenCalledTimes(1);
    });

    afterEach(() => vi.restoreAllMocks());
});
