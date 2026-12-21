import { describe, expect, it, vi } from 'vitest';
import Inflight from '@Http/Delivery/Inflight';

describe('Inflight.share should send one request for each delivery setting', () => {
    it.each([
        { first: { timeout: 100 }, second: { timeout: 5000 } },
        { first: { retry: 0 }, second: { retry: 3 } },
    ])('when two identical GET requests differ in $second', async ({ first, second }) => {
        const inflight = new Inflight();
        const run = vi.fn(() => new Promise<Response>((resolve) => setTimeout(() => resolve(new Response('ok')), 5)));
        const request = { url: 'https://api.example.com/users', init: { method: 'GET' } };

        await Promise.all([
            inflight.share(request, { dedupe: true, ...first }, run),
            inflight.share(request, { dedupe: true, ...second }, run),
        ]);

        expect(run).toHaveBeenCalledTimes(2);
    });
});
