import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import Store from '@Http/Delivery/Store';

describe('Store.share should return the stale response at once and refresh it in the background', () => {
    beforeEach(() => {
        vi.useFakeTimers();
    });

    it('when the stored response is older than ttl but within stale', async () => {
        const store = new Store();
        const bodies = ['old', 'new'];
        const run = vi.fn(() => Promise.resolve(new Response(bodies.shift(), { status: 200 })));
        const request = { url: 'https://api.example.com/users', init: {} };
        const options = { cache: { ttl: 1000, stale: 60_000 } };

        await store.share(request, options, run);
        vi.advanceTimersByTime(2000);

        const stale = await store.share(request, options, run);

        await vi.waitFor(() => expect(run).toHaveBeenCalledTimes(2));
        await vi.runAllTimersAsync();
        const fresh = await store.share(request, options, run);

        expect([await stale.text(), await fresh.text()]).toEqual(['old', 'new']);
    });

    afterEach(() => {
        vi.useRealTimers();
    });
});
