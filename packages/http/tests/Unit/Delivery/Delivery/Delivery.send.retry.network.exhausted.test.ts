import { afterEach, beforeEach, describe, expect, it, vi, type MockInstance } from 'vitest';
import Delivery from '@Http/Delivery/Delivery';
import FetchTransport from '@Http/Transport/FetchTransport';

describe('Delivery.send should reject with the last error', () => {
    let fetch: MockInstance;

    beforeEach(() => {
        fetch = vi.spyOn(globalThis, 'fetch').mockRejectedValue(new TypeError('Failed to fetch'));
    });

    it('when every attempt fails with a network error', async () => {
        const sending = Delivery.send(
            { url: 'https://api.example.com/users', init: {} },
            { retry: { limit: 2, delay: 0 } },
            new FetchTransport()
        );

        await expect(sending).rejects.toHaveProperty('name', 'TypeError');
        expect(fetch).toHaveBeenCalledTimes(3);
    });

    afterEach(() => vi.restoreAllMocks());
});
