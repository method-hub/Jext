import { describe, expect, it, vi } from 'vitest';
import Store from '@Http/Delivery/Store';

describe('Store.share should not store the response', () => {
    it.each([
        ['404', () => new Response('missing', { status: 404 })],
        ['201', () => new Response('made', { status: 201 })],
        ['200 with Cache-Control: no-store', () => new Response('ok', { headers: { 'Cache-Control': 'no-store' } })],
    ])('when it is %s', async (_name, respond) => {
        const store = new Store();
        const run = vi.fn(() => Promise.resolve(respond()));
        const request = { url: 'https://api.example.com/users', init: {} };

        await store.share(request, { cache: { ttl: 60_000 } }, run);

        await store.share(request, { cache: { ttl: 60_000 } }, run);

        expect(run).toHaveBeenCalledTimes(2);
    });
});
