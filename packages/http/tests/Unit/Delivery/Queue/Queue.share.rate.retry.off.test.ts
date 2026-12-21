import { describe, expect, it } from 'vitest';
import Queue from '@Http/Delivery/Queue';
import type { SendOptions } from '@Http/Contract/SendOptions';

describe('Queue.share should give run no pace', () => {
    it('when the queue has a limit and no rate', async () => {
        const queue = new Queue();
        const options = { queue: { limit: 2 } } as SendOptions;
        let given: unknown = 'not called';
        const run = (_init: RequestInit, settings: SendOptions): Promise<Response> => {
            given = (settings as SendOptions & { pace?: unknown }).pace;

            return Promise.resolve(new Response('ok'));
        };

        await queue.share({ url: '/users', init: {} }, options, run);

        expect(given).toBeUndefined();
    });
});
