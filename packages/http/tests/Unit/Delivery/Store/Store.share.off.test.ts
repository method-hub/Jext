import { describe, expect, it, vi } from 'vitest';
import type { Outgoing } from '@Http/Contract/Hooks';
import type { SendOptions } from '@Http/Contract/SendOptions';
import Store from '@Http/Delivery/Store';

describe('Store.share should send every request with cache off', () => {
    it.each<[string, Outgoing, SendOptions]>([
        ['a GET without cache', { url: 'https://api.example.com/users', init: {} }, {}],
        ['a GET with cache: false', { url: 'https://api.example.com/users', init: {} }, { cache: false }],
        ['a HEAD', { url: 'https://api.example.com/users', init: { method: 'HEAD' } }, { cache: { ttl: 60_000 } }],
        [
            'a Request object',
            { url: new Request('https://api.example.com/users'), init: {} },
            { cache: { ttl: 60_000 } },
        ],
        [
            'a GET with a progress listener',
            { url: 'https://api.example.com/users', init: {} },
            { cache: { ttl: 60_000 }, onDownloadProgress: () => 0 },
        ],
    ])('when the request is %s', async (_name, request, options) => {
        const store = new Store();
        const run = vi.fn((_init: RequestInit, _options: SendOptions) => Promise.resolve(new Response('ok')));

        await store.share(request, options, run);

        await store.share(request, options, run);

        expect(run).toHaveBeenCalledTimes(2);
        expect(run.mock.calls[1][1]).not.toHaveProperty('cache');
    });
});
