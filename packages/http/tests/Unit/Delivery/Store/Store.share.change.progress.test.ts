import { describe, expect, it, vi } from 'vitest';
import Store from '@Http/Delivery/Store';

describe('Store.share should drop the stored responses of the path a request changed', () => {
    it('when the POST has a progress listener', async () => {
        const store = new Store();
        const run = vi.fn(() => Promise.resolve(new Response('ok')));
        const options = { cache: { ttl: 60_000 } };
        const read = { url: 'https://api.example.com/users', init: {} };
        const change = { url: 'https://api.example.com/users', init: { method: 'POST' } };

        await store.share(read, options, run);

        await store.share(change, { onUploadProgress: () => null }, run);

        await store.share(read, options, run);
        expect(run).toHaveBeenCalledTimes(3);
    });
});
