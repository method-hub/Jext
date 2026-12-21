import { describe, expect, it } from 'vitest';
import Queue from '@Http/Delivery/Queue';
import type { SendOptions } from '@Http/Contract/SendOptions';

describe('Queue.share should keep no more requests in flight than the limit', () => {
    it('when five requests are sent with a limit of two', async () => {
        const queue = new Queue();
        const options = { queue: { limit: 2 } } as SendOptions;
        let active = 0;
        let most = 0;
        const run = async (): Promise<Response> => {
            active += 1;
            most = Math.max(most, active);
            await new Promise((resolve) => setTimeout(resolve, 5));
            active -= 1;

            return new Response('ok');
        };
        const request = { url: '/users', init: {} };

        const responses = await Promise.all([1, 2, 3, 4, 5].map(() => queue.share(request, options, run)));

        expect(responses).toHaveLength(5);
        expect(most).toBe(2);
    });
});
