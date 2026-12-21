import { describe, expect, it, vi } from 'vitest';
import Authorizer from '@Http/Delivery/Authorizer';
import type { Outgoing } from '@Http/Contract/Hooks';

describe('Authorizer.send should send a copy of a Request object with its headers and the token', () => {
    it('when the request is a Request with a body and gets a 401 first', async () => {
        let token = 'old';
        const bodies: string[] = [];
        const send = vi.fn(async ({ url, init }: Outgoing) => {
            const request = new Request(url, init);

            bodies.push(await request.text());

            return new Response(null, { status: request.headers.get('Authorization') === 'Bearer new' ? 200 : 401 });
        });
        const original = new Request('https://api.example.com/notes', {
            method: 'POST',
            body: 'note',
            headers: { 'X-Trace': '1' },
        });
        const auth = { token: () => token, refresh: () => (token = 'new') };

        const response = await Authorizer.send(auth, { url: original, init: {} }, send);

        const [[first]] = send.mock.calls;

        expect(response.status).toBe(200);
        expect(bodies).toEqual(['note', 'note']);
        expect(new Headers(first.init.headers).get('X-Trace')).toBe('1');
        expect(original.bodyUsed).toBe(false);
    });
});
