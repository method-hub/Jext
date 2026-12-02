import { describe, expect, it, vi } from 'vitest';
import Kit from '@Http/Root/Kit';

describe('Kit.transport should call the fetch of the client as a plain function', () => {
    it('when the fetch must not be called as a method, like the global fetch', async () => {
        const send = vi.fn(function (this: unknown, _url: string | Request, _init: RequestInit): Promise<Response> {
            return Promise.resolve(new Response('ok'));
        });
        const transport = new Kit([]).transport('https://api.example.com/users', {}, send);

        await transport.send('https://api.example.com/users', { method: 'GET' });

        expect(send.mock.contexts).toEqual([void 0]);
    });
});
