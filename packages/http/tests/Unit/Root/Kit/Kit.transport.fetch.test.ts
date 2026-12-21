import { describe, expect, it, vi } from 'vitest';
import Kit from '@Http/Root/Kit';

describe('Kit.transport should send the request through the fetch of the client', () => {
    it('when the client has its own fetch', async () => {
        const send = vi.fn((_url: string | Request, _init: RequestInit) => Promise.resolve(new Response('ok')));
        const transport = new Kit([]).transport('https://api.example.com/users', {}, send);

        await transport.send('https://api.example.com/users', { method: 'GET' });

        expect(send).toHaveBeenCalledWith('https://api.example.com/users', { method: 'GET' });
    });
});
