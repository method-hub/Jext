import { describe, expect, it, vi } from 'vitest';
import Queue from '@Http/Delivery/Queue';
import type { SendOptions } from '@Http/Contract/SendOptions';

describe('Queue.share should reject at once with the reason of the signal', () => {
    it('when the signal is already aborted', async () => {
        const queue = new Queue();
        const run = vi.fn(() => Promise.resolve(new Response('ok')));
        const signal = AbortSignal.abort();

        const sending = queue.share({ url: '/users', init: { signal } }, { queue: { limit: 1 } } as SendOptions, run);

        await expect(sending).rejects.toHaveProperty('name', 'AbortError');
        expect(run).not.toHaveBeenCalled();
    });
});
