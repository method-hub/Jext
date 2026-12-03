import { describe, expect, it, vi } from 'vitest';
import Queue from '@Http/Delivery/Queue';
import type { Run } from '@Http/Contract/Sharing';

describe('Queue.share should send the request at once', () => {
    it('when the client has no queue option', async () => {
        const queue = new Queue();
        const response = new Response('ok');
        const run = vi.fn<Run>(() => Promise.resolve(response));
        const init = { method: 'GET' };

        const answer = await queue.share({ url: '/users', init }, { timeout: 100 }, run);

        expect(answer).toBe(response);
        expect(run).toHaveBeenCalledWith(init, { timeout: 100 });
    });
});
