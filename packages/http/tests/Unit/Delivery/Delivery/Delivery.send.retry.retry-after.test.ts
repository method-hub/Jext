import { afterEach, beforeEach, describe, expect, it, vi, type MockInstance } from 'vitest';
import Delivery from '@Http/Delivery/Delivery';
import FetchTransport from '@Http/Transport/FetchTransport';

describe('Delivery.send should wait as long as Retry-After says', () => {
    let fetch: MockInstance;

    beforeEach(() => {
        vi.useFakeTimers();
        fetch = vi
            .spyOn(globalThis, 'fetch')
            .mockResolvedValueOnce(new Response(null, { status: 429, headers: { 'Retry-After': '2' } }))
            .mockResolvedValueOnce(new Response('ok'));
    });

    it('when the server answers 429 with Retry-After: 2', async () => {
        const sending = Delivery.send(
            { url: 'https://api.example.com/users', init: {} },
            { retry: 1 },
            new FetchTransport()
        );

        await vi.advanceTimersByTimeAsync(1999);
        const before = fetch.mock.calls.length;

        await vi.advanceTimersByTimeAsync(1);
        await sending;

        expect(before).toBe(1);
        expect(fetch).toHaveBeenCalledTimes(2);
    });

    afterEach(() => {
        vi.useRealTimers();
        vi.restoreAllMocks();
    });
});
