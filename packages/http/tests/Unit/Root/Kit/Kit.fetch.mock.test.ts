import { describe, expect, it, vi } from 'vitest';
import Kit from '@Http/Root/Kit';
import { mock } from '@metapraxis/jext-http/mock';

describe('Kit.fetch should give the fetch of the mock plugin', () => {
    it('when the client has a fetch of its own too', async () => {
        const send = vi.fn((_url: string | Request, _init: RequestInit) => Promise.resolve(new Response('network')));
        const kit = new Kit([], [mock({ '/users': 'mocked' })]);

        const response = await kit.fetch(send)('https://api.example.com/users', {});

        expect(await response.json()).toBe('mocked');
        expect(send).not.toHaveBeenCalled();
    });
});
