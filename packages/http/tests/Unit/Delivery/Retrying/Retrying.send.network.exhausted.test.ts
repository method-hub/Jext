import { afterEach, beforeEach, describe, expect, it, vi, type MockInstance } from 'vitest';
import Retrying from '@Http/Delivery/Retrying';
import FetchTransport from '@Http/Transport/FetchTransport';

describe('Retrying.send should reject with the last error', () => {
    let fetch: MockInstance;

    beforeEach(() => {
        fetch = vi.spyOn(globalThis, 'fetch').mockRejectedValue(new TypeError('Failed to fetch'));
    });

    it('when every attempt fails with a network error', async () => {
        const sending = Retrying.send(
            { url: 'https://api.example.com/users', init: {} },
            { limit: 2, delay: 0 },
            new FetchTransport()
        );

        await expect(sending).rejects.toHaveProperty('name', 'TypeError');
        expect(fetch).toHaveBeenCalledTimes(3);
    });

    afterEach(() => vi.restoreAllMocks());
});
