import { describe, expect, it, vi } from 'vitest';
import Store from '@Http/Delivery/Store';

describe('Store.share should answer from memory without a request', () => {
    it('when the stored response is younger than ttl', async () => {
        const store = new Store();
        const run = vi.fn(() => Promise.resolve(new Response('ok', { status: 200 })));
        const request = { url: 'https://api.example.com/users', init: { method: 'GET' } };
        const first = await store.share(request, { cache: { ttl: 60_000 } }, run);

        const second = await store.share(request, { cache: { ttl: 60_000 } }, run);

        expect(run).toHaveBeenCalledTimes(1);
        expect([await first.text(), await second.text()]).toEqual(['ok', 'ok']);
    });
});
