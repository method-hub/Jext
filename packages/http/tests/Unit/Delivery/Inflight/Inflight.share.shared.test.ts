import { describe, expect, it, vi } from 'vitest';
import Inflight from '@Http/Delivery/Inflight';

describe('Inflight.share should send one request for identical requests in flight', () => {
    it('when two GET requests with a string URL and no listeners are shared', async () => {
        const inflight = new Inflight();
        const run = vi.fn(() => new Promise<Response>((resolve) => setTimeout(() => resolve(new Response('ok')), 5)));
        const request = { url: 'https://api.example.com/users', init: { method: 'GET' } };

        const responses = await Promise.all([
            inflight.share(request, { dedupe: true }, run),
            inflight.share(request, { dedupe: true }, run),
        ]);

        expect(run).toHaveBeenCalledTimes(1);
        expect(await Promise.all(responses.map((response) => response.text()))).toEqual(['ok', 'ok']);
    });
});
