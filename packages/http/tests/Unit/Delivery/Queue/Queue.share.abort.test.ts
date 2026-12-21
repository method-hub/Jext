import { describe, expect, it, vi } from 'vitest';
import Queue from '@Http/Delivery/Queue';
import type { SendOptions } from '@Http/Contract/SendOptions';

describe('Queue.share should take a waiting request out of the queue with the reason of its signal', () => {
    it('when its signal aborts while another request holds the only place', async () => {
        const queue = new Queue();
        const options = { queue: { limit: 1 } } as SendOptions;
        const controller = new AbortController();
        let release = (): void => void 0;
        const first = queue.share(
            { url: '/a', init: {} },
            options,
            () => new Promise<Response>((resolve) => (release = () => resolve(new Response('a'))))
        );
        const run = vi.fn(() => Promise.resolve(new Response('b')));
        const second = queue.share({ url: '/b', init: { signal: controller.signal } }, options, run);
        const third = queue.share({ url: '/c', init: {} }, options, () => Promise.resolve(new Response('c')));

        controller.abort();

        await expect(second).rejects.toHaveProperty('name', 'AbortError');
        release();
        await expect(first).resolves.toBeInstanceOf(Response);
        await expect(third).resolves.toBeInstanceOf(Response);
        expect(run).not.toHaveBeenCalled();
    });
});
