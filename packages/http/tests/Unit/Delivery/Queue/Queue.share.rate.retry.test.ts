import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import Queue from '@Http/Delivery/Queue';
import type { SendOptions } from '@Http/Contract/SendOptions';

describe('Queue.share should give run a pace that counts a repeated attempt against the rate', () => {
    beforeEach(() => {
        vi.useFakeTimers();
    });

    it('when a request with a rate of two a second repeats its attempt twice', async () => {
        const queue = new Queue();
        const options = { queue: { rate: { count: 2, per: 1000 } } } as SendOptions;
        const starts: number[] = [];
        const begin = Date.now();
        const run = async (_init: RequestInit, settings: SendOptions): Promise<Response> => {
            const { pace } = settings as SendOptions & { pace: () => Promise<void> };

            starts.push(Date.now() - begin);
            await pace();
            starts.push(Date.now() - begin);
            await pace();
            starts.push(Date.now() - begin);

            return new Response('ok');
        };
        const sending = queue.share({ url: '/users', init: {} }, options, run);

        await vi.advanceTimersByTimeAsync(1000);
        await sending;

        expect(starts).toEqual([0, 0, 1000]);
    });

    afterEach(() => {
        vi.useRealTimers();
    });
});
