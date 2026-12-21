import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import Store from '@Http/Delivery/Store';

describe('Store.share should keep the stale response', () => {
    beforeEach(() => {
        vi.useFakeTimers();
    });

    it('when the refresh in the background fails', async () => {
        const store = new Store();
        const run = vi.fn(() => Promise.resolve(new Response('old')));
        const request = { url: 'https://api.example.com/users', init: {} };
        const options = { cache: { ttl: 1000, stale: 60_000 } };

        await store.share(request, options, run);
        vi.advanceTimersByTime(2000);
        run.mockRejectedValueOnce(new TypeError('fetch failed'));
        await store.share(request, options, run);
        await vi.runAllTimersAsync();

        const response = await store.share(request, options, run);

        expect(await response.text()).toBe('old');
    });

    afterEach(() => {
        vi.useRealTimers();
    });
});
