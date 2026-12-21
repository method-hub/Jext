import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import Queue from '@Http/Delivery/Queue';
import type { SendOptions } from '@Http/Contract/SendOptions';

describe('Queue.share should wait for the rate with one timer', () => {
    beforeEach(() => {
        vi.useFakeTimers();
    });

    it('when five requests wait for a rate of one a second', async () => {
        const queue = new Queue();
        const options = { queue: { rate: { count: 1, per: 1000 } } } as SendOptions;
        const run = (): Promise<Response> => Promise.resolve(new Response('ok'));
        const sending = Promise.all([1, 2, 3, 4, 5].map(() => queue.share({ url: '/users', init: {} }, options, run)));

        await vi.advanceTimersByTimeAsync(0);

        const timers = vi.getTimerCount();

        await vi.advanceTimersByTimeAsync(4000);
        await sending;

        expect(timers).toBe(1);
    });

    afterEach(() => {
        vi.useRealTimers();
    });
});
