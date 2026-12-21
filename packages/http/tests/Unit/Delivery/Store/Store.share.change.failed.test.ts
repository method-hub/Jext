import { describe, expect, it, vi } from 'vitest';
import Store from '@Http/Delivery/Store';

describe('Store.share should keep the stored responses', () => {
    it('when the request that changes data fails', async () => {
        const store = new Store();
        const run = vi.fn(() => Promise.resolve(new Response('ok')));
        const request = { url: 'https://api.example.com/users', init: {} };
        const options = { cache: { ttl: 60_000 } };

        await store.share(request, options, run);
        run.mockResolvedValueOnce(new Response('busy', { status: 503 }));
        await store.share({ url: request.url, init: { method: 'DELETE' } }, {}, run);

        await store.share(request, options, run);

        expect(run).toHaveBeenCalledTimes(2);
    });
});
