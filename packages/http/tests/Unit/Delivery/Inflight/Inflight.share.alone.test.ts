import { describe, expect, it, vi } from 'vitest';
import type { Outgoing } from '@Http/Contract/Hooks';
import type { SendOptions } from '@Http/Contract/SendOptions';
import Inflight from '@Http/Delivery/Inflight';

describe('Inflight.share should run every request on its own', () => {
    it.each<[string, Outgoing, SendOptions]>([
        ['a GET without dedupe', { url: 'https://api.example.com/users', init: {} }, {}],
        ['a POST', { url: 'https://api.example.com/users', init: { method: 'POST' } }, { dedupe: true }],
        ['a Request object', { url: new Request('https://api.example.com/users'), init: {} }, { dedupe: true }],
        [
            'a GET with a progress listener',
            { url: 'https://api.example.com/users', init: {} },
            { dedupe: true, onDownloadProgress: () => 0 },
        ],
    ])('when the request is %s', async (_name, request, options) => {
        const inflight = new Inflight();
        const run = vi.fn(() => Promise.resolve(new Response('ok')));

        await Promise.all([inflight.share(request, options, run), inflight.share(request, options, run)]);

        expect(run).toHaveBeenCalledTimes(2);
    });
});
