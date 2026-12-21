import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import Store from '@Http/Delivery/Store';

describe('Store.share should wait for the server', () => {
    beforeEach(() => {
        vi.useFakeTimers();
    });

    it('when the stored response is older than ttl and stale together', async () => {
        const store = new Store();
        const bodies = ['old', 'new'];
        const run = vi.fn(() => Promise.resolve(new Response(bodies.shift(), { status: 200 })));
        const request = { url: 'https://api.example.com/users', init: {} };
        const options = { cache: { ttl: 1000, stale: 1000 } };

        await store.share(request, options, run);
        vi.advanceTimersByTime(3000);

        const response = await store.share(request, options, run);

        expect(await response.text()).toBe('new');
        expect(run).toHaveBeenCalledTimes(2);
    });

    afterEach(() => {
        vi.useRealTimers();
    });
});
