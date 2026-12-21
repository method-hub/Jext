import { afterEach, beforeEach, describe, expect, it, vi, type MockInstance } from 'vitest';
import Retrying from '@Http/Delivery/Retrying';
import FetchTransport from '@Http/Transport/FetchTransport';

describe('Retrying.send should wait before the repeat', () => {
    let fetch: MockInstance;

    beforeEach(() => {
        vi.useFakeTimers();
        fetch = vi
            .spyOn(globalThis, 'fetch')
            .mockResolvedValueOnce(new Response(null, { status: 503 }))
            .mockResolvedValueOnce(new Response('ok'));
    });

    it('when the default delay of 300 ms applies', async () => {
        const sending = Retrying.send({ url: 'https://api.example.com/users', init: {} }, 1, new FetchTransport());

        await vi.advanceTimersByTimeAsync(299);
        const before = fetch.mock.calls.length;

        await vi.advanceTimersByTimeAsync(1);
        const response = await sending;

        expect(before).toBe(1);
        expect(fetch).toHaveBeenCalledTimes(2);
        expect(response.status).toBe(200);
    });

    afterEach(() => {
        vi.useRealTimers();
        vi.restoreAllMocks();
    });
});
