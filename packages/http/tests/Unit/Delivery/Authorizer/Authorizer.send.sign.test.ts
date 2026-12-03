import { describe, expect, it, vi } from 'vitest';
import Authorizer from '@Http/Delivery/Authorizer';
import type { Outgoing } from '@Http/Contract/Hooks';

describe('Authorizer.send should sign the request with the token', () => {
    it('when the token is a string and the scheme is the default one', async () => {
        const send = vi.fn((_request: Outgoing) => Promise.resolve(new Response('ok')));
        const request = { url: 'https://api.example.com/me', init: { headers: { Accept: 'application/json' } } };

        await Authorizer.send({ token: () => 'abc' }, request, send);

        const [[sent]] = send.mock.calls;
        const headers = new Headers(sent.init.headers);

        expect(headers.get('Authorization')).toBe('Bearer abc');
        expect(headers.get('Accept')).toBe('application/json');
    });
});
