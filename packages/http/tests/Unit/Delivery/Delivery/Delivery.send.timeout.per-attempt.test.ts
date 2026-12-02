import { afterEach, beforeEach, describe, expect, it, vi, type MockInstance } from 'vitest';
import Delivery from '@Http/Delivery/Delivery';
import FetchTransport from '@Http/Transport/FetchTransport';

describe('Delivery.send should give every attempt its own signal', () => {
    let fetch: MockInstance;

    beforeEach(() => {
        fetch = vi
            .spyOn(globalThis, 'fetch')
            .mockResolvedValueOnce(new Response(null, { status: 503 }))
            .mockResolvedValueOnce(new Response('ok'));
    });

    it('when a request with a timeout is repeated', async () => {
        await Delivery.send(
            { url: 'https://api.example.com/users', init: {} },
            { timeout: 1000, retry: { limit: 1, delay: 0 } },
            new FetchTransport()
        );

        const [[, first], [, second]] = fetch.mock.calls as Array<[string, RequestInit]>;

        expect(first.signal).toBeInstanceOf(AbortSignal);
        expect(second.signal).toBeInstanceOf(AbortSignal);
        expect(second.signal).not.toBe(first.signal);
    });

    afterEach(() => vi.restoreAllMocks());
});
