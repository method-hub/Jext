import { describe, expect, it, vi } from 'vitest';
import type { Sharing } from '@Http/Contract/Sharing';
import Store from '@Http/Delivery/Store';

describe('Store.share should pass a request on to the next sharing with cache off', () => {
    it('when another plugin added a sharing before it', async () => {
        const share = vi.fn<Sharing['share']>(() => Promise.resolve(new Response('ok')));
        const store = new Store({ share, clear: () => {} });
        const run = vi.fn(() => Promise.resolve(new Response('run')));
        const request = { url: 'https://api.example.com/users', init: {} };

        const response = await store.share(request, { cache: { ttl: 60_000 }, dedupe: true }, run);

        expect(await response.text()).toBe('ok');
        expect(share).toHaveBeenCalledWith(expect.objectContaining({ url: request.url }), { dedupe: true }, run);
        expect(run).not.toHaveBeenCalled();
    });
});
