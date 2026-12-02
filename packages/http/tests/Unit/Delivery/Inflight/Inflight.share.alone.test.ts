import { describe, expect, it, vi } from 'vitest';
import type { Outgoing } from '@Http/Contract/Hooks';
import type { SendOptions } from '@Http/Contract/SendOptions';
import Inflight from '@Http/Delivery/Inflight';

describe('Inflight.share should run every request on its own', () => {
    it.each<[string, Outgoing, SendOptions]>([
        ['a POST', { url: 'https://api.example.com/users', init: { method: 'POST' } }, {}],
        ['a Request object', { url: new Request('https://api.example.com/users'), init: {} }, {}],
        [
            'a GET with a progress listener',
            { url: 'https://api.example.com/users', init: {} },
            { onDownloadProgress: () => 0 },
        ],
    ])('when the request is %s', async (_name, request, options) => {
        const inflight = new Inflight();
        const run = vi.fn(() => Promise.resolve(new Response('ok')));

        await Promise.all([inflight.share(request, options, run), inflight.share(request, options, run)]);

        expect(run).toHaveBeenCalledTimes(2);
    });
});
