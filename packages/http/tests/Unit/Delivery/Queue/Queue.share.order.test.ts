import { describe, expect, it } from 'vitest';
import Queue from '@Http/Delivery/Queue';
import type { SendOptions } from '@Http/Contract/SendOptions';

describe('Queue.share should start the waiting requests in the order they came', () => {
    it('when four requests wait for one place', async () => {
        const queue = new Queue();
        const options = { queue: { limit: 1 } } as SendOptions;
        const started: string[] = [];
        const send = (name: string): Promise<Response> =>
            queue.share({ url: `/${name}`, init: {} }, options, async () => {
                started.push(name);
                await new Promise((resolve) => setTimeout(resolve, 1));

                return new Response(name);
            });

        await Promise.all(['a', 'b', 'c', 'd'].map(send));

        expect(started).toEqual(['a', 'b', 'c', 'd']);
    });
});
