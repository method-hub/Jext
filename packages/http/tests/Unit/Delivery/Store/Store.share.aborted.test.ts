import { describe, expect, it, vi } from 'vitest';
import Store from '@Http/Delivery/Store';

describe('Store.share should reject with an AbortError', () => {
    it('when the signal has already aborted and a fresh response is stored', async () => {
        const store = new Store();
        const run = vi.fn(() => Promise.resolve(new Response('ok', { status: 200 })));
        const controller = new AbortController();
        const url = 'https://api.example.com/users';

        await store.share({ url, init: { method: 'GET' } }, { cache: { ttl: 60_000 } }, run);
        controller.abort();

        const sharing = store.share(
            { url, init: { method: 'GET', signal: controller.signal } },
            { cache: { ttl: 60_000 } },
            run
        );

        await expect(sharing).rejects.toHaveProperty('name', 'AbortError');
        expect(run).toHaveBeenCalledTimes(1);
    });
});
