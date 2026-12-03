import { describe, expect, it, vi } from 'vitest';
import FetchTransport from '@Http/Transport/FetchTransport';

describe('FetchTransport.send should call the fetch of the client', () => {
    it('when the client has its own fetch', async () => {
        const send = vi.fn<(url: string | Request, init: RequestInit) => Promise<Response>>(() =>
            Promise.resolve(new Response('ok'))
        );
        const transport = new FetchTransport(() => null, send);

        const response = await transport.send('https://api.example.com/report', { method: 'GET' });

        expect(send).toHaveBeenCalledWith('https://api.example.com/report', { method: 'GET' });
        expect(await response.text()).toBe('ok');
    });
});
