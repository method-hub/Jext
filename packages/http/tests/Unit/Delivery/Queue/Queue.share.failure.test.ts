import { describe, expect, it } from 'vitest';
import Queue from '@Http/Delivery/Queue';
import type { SendOptions } from '@Http/Contract/SendOptions';

describe('Queue.share should give the place back', () => {
    it('when the request fails', async () => {
        const queue = new Queue();
        const options = { queue: { limit: 1 } } as SendOptions;
        const failing = queue.share({ url: '/a', init: {} }, options, () =>
            Promise.reject(new TypeError('fetch failed'))
        );
        const next = queue.share({ url: '/b', init: {} }, options, () => Promise.resolve(new Response('b')));

        await expect(failing).rejects.toHaveProperty('name', 'TypeError');

        await expect(next).resolves.toBeInstanceOf(Response);
    });
});
