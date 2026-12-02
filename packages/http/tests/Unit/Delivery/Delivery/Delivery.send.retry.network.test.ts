import { afterEach, beforeEach, describe, expect, it, vi, type MockInstance } from 'vitest';
import Delivery from '@Http/Delivery/Delivery';
import FetchTransport from '@Http/Transport/FetchTransport';

describe('Delivery.send should repeat the request', () => {
    let fetch: MockInstance;

    beforeEach(() => {
        fetch = vi
            .spyOn(globalThis, 'fetch')
            .mockRejectedValueOnce(new TypeError('Failed to fetch'))
            .mockResolvedValueOnce(new Response('ok'));
    });

    it('when the first attempt fails with a network error', async () => {
        const response = await Delivery.send(
            { url: 'https://api.example.com/users', init: {} },
            { retry: { limit: 1, delay: 0 } },
            new FetchTransport()
        );

        expect(await response.text()).toBe('ok');
        expect(fetch).toHaveBeenCalledTimes(2);
    });

    afterEach(() => vi.restoreAllMocks());
});
