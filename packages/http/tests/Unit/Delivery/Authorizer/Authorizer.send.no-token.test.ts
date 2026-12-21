import { describe, expect, it, vi } from 'vitest';
import Authorizer from '@Http/Delivery/Authorizer';
import type { Outgoing } from '@Http/Contract/Hooks';

describe('Authorizer.send should send the request without Authorization', () => {
    it.each([null, void 0, ''])('when the token is %j', async (token) => {
        const send = vi.fn((_request: Outgoing) => Promise.resolve(new Response('ok')));

        await Authorizer.send({ token: () => token }, { url: '/me', init: {} }, send);

        const [[sent]] = send.mock.calls;

        expect(new Headers(sent.init.headers).has('Authorization')).toBe(false);
    });
});
