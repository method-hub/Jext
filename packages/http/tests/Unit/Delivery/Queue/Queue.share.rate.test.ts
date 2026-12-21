import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import Queue from '@Http/Delivery/Queue';
import type { SendOptions } from '@Http/Contract/SendOptions';

describe('Queue.share should start no more requests in a window than the rate allows', () => {
    beforeEach(() => {
        vi.useFakeTimers();
    });

    it('when three requests are sent with a rate of two a second', async () => {
        const queue = new Queue();
        const options = { queue: { rate: { count: 2, per: 1000 } } } as SendOptions;
        const starts: number[] = [];
        const run = (): Promise<Response> => {
            starts.push(Date.now());

            return Promise.resolve(new Response('ok'));
        };
        const begin = Date.now();
        const sending = Promise.all([1, 2, 3].map(() => queue.share({ url: '/users', init: {} }, options, run)));

        await vi.advanceTimersByTimeAsync(1000);
        await sending;

        expect(starts.map((start) => start - begin)).toEqual([0, 0, 1000]);
    });

    afterEach(() => {
        vi.useRealTimers();
    });
});
