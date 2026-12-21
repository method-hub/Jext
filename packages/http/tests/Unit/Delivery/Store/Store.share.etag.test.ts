import { describe, expect, it, vi } from 'vitest';
import Store from '@Http/Delivery/Store';

describe('Store.share should ask with the validators and return the stored body on 304', () => {
    it.each([
        ['ETag', 'if-none-match', '"v1"'],
        ['Last-Modified', 'if-modified-since', 'Wed, 02 Dec 2026 10:00:00 GMT'],
    ])('when the stored response has %s', async (name, header, value) => {
        const store = new Store();
        const sent: Headers[] = [];
        const responses = [
            new Response('ok', { status: 200, headers: { [name]: value } }),
            new Response(null, { status: 304 }),
        ];
        const run = vi.fn((init: RequestInit) => {
            sent.push(new Headers(init.headers));

            return Promise.resolve(responses.shift() as Response);
        });
        const request = { url: 'https://api.example.com/users', init: {} };

        await store.share(request, { cache: {} }, run);

        const response = await store.share(request, { cache: {} }, run);

        expect(sent[1].get(header)).toBe(value);
        expect([response.status, await response.text()]).toEqual([200, 'ok']);
    });
});
