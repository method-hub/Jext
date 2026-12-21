import { afterEach, beforeEach, describe, expect, it, vi, type MockInstance } from 'vitest';
import Kit from '@Http/Root/Kit';

describe('Kit.transport should send the request through fetch', () => {
    let fetch: MockInstance;

    beforeEach(() => {
        fetch = vi.spyOn(globalThis, 'fetch').mockResolvedValue(new Response('ok'));
    });

    it('when the request has no progress listener', async () => {
        const kit = new Kit([]);
        const transport = kit.transport('https://api.example.com/users', {});

        await transport.send('https://api.example.com/users', { method: 'GET' });

        expect(fetch).toHaveBeenCalledWith('https://api.example.com/users', { method: 'GET' });
    });

    afterEach(() => vi.restoreAllMocks());
});
