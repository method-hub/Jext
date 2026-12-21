import { describe, expect, it, vi } from 'vitest';
import Store from '@Http/Delivery/Store';

describe('Store.share should drop the stored response', () => {
    it('when a refresh gets a 200 with Cache-Control: no-store', async () => {
        const store = new Store();
        const responses = [
            new Response('old'),
            new Response('private', { headers: { 'Cache-Control': 'no-store' } }),
            new Response('new'),
        ];
        const run = vi.fn(() => Promise.resolve(responses.shift() as Response));
        const read = { url: 'https://api.example.com/me', init: {} };

        await store.share(read, { cache: { ttl: 0 } }, run);
        await store.share(read, { cache: { ttl: 0 } }, run);

        const third = await store.share(read, { cache: { ttl: 60_000 } }, run);

        expect(await third.text()).toBe('new');
        expect(run).toHaveBeenCalledTimes(3);
    });
});
