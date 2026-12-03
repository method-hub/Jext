import { describe, expect, it, vi } from 'vitest';
import Queue from '@Http/Delivery/Queue';
import type { SendOptions } from '@Http/Contract/SendOptions';
import type { Run, Sharing } from '@Http/Contract/Sharing';

describe('Queue.share should pass the request to the next sharing with the queue option off', () => {
    it('when another plugin added a sharing before', async () => {
        const share = vi.fn((request: { url: string | Request; init: RequestInit }, _options: SendOptions, run: Run) =>
            run(request.init, {})
        );
        const next: Sharing = { share, clear: vi.fn() };
        const queue = new Queue(next);
        const run = vi.fn<Run>(() => Promise.resolve(new Response('ok')));

        await queue.share({ url: '/users', init: {} }, { queue: { limit: 1 }, dedupe: true } as SendOptions, run);

        const [[, options]] = share.mock.calls;

        expect(options).toEqual({ dedupe: true });
        expect(run).toHaveBeenCalledTimes(1);
    });
});
