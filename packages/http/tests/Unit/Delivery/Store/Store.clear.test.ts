import { describe, expect, it, vi } from 'vitest';
import Store from '@Http/Delivery/Store';

describe('Store.clear should make the next request go to the server', () => {
    it('when a fresh response is stored', async () => {
        const store = new Store();
        const run = vi.fn(() => Promise.resolve(new Response('ok', { status: 200 })));
        const request = { url: 'https://api.example.com/users', init: { method: 'GET' } };

        await store.share(request, { cache: { ttl: 60_000 } }, run);

        store.clear();

        await store.share(request, { cache: { ttl: 60_000 } }, run);
        expect(run).toHaveBeenCalledTimes(2);
    });
});
