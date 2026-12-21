import { describe, expect, it, vi } from 'vitest';
import Store from '@Http/Delivery/Store';

describe('Store.share should drop the oldest response', () => {
    it('when the client keeps more responses than the limit', async () => {
        const store = new Store();
        const run = vi.fn(() => Promise.resolve(new Response('ok')));
        const options = { cache: { ttl: 60_000, limit: 1 } };
        const first = { url: 'https://api.example.com/users', init: {} };
        const second = { url: 'https://api.example.com/posts', init: {} };

        await store.share(first, options, run);
        await store.share(second, options, run);

        await store.share(first, options, run);

        expect(run).toHaveBeenCalledTimes(3);
    });
});
