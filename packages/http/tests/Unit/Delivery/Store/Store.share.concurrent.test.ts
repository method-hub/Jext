import { describe, expect, it, vi } from 'vitest';
import Store from '@Http/Delivery/Store';

describe('Store.share should send one request for identical misses', () => {
    it('when two requests for the same URL wait for the server at once', async () => {
        const store = new Store();
        const run = vi.fn(() => new Promise<Response>((resolve) => setTimeout(() => resolve(new Response('ok')), 5)));
        const request = { url: 'https://api.example.com/users', init: {} };
        const options = { cache: { ttl: 60_000 } };

        const responses = await Promise.all([store.share(request, options, run), store.share(request, options, run)]);

        expect(run).toHaveBeenCalledTimes(1);
        expect(await Promise.all(responses.map((response) => response.text()))).toEqual(['ok', 'ok']);
    });
});
