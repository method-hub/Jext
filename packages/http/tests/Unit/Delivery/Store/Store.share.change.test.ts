import { describe, expect, it, vi } from 'vitest';
import Store from '@Http/Delivery/Store';

describe('Store.share should drop the stored responses of the path a request changed', () => {
    it('when a POST succeeds', async () => {
        const store = new Store();
        const run = vi.fn(() => Promise.resolve(new Response('ok')));
        const options = { cache: { ttl: 60_000 } };
        const urls = [
            'https://api.example.com/users?page=2',
            'https://api.example.com/users/42',
            'https://api.example.com/posts',
        ];

        await Promise.all(urls.map((url) => store.share({ url, init: {} }, options, run)));
        await store.share({ url: 'https://api.example.com/users', init: { method: 'POST' } }, {}, run);
        run.mockClear();

        await Promise.all(urls.map((url) => store.share({ url, init: {} }, options, run)));

        expect(run).toHaveBeenCalledTimes(2);
    });
});
