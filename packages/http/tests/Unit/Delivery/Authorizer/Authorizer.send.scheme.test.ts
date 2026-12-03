import { describe, expect, it, vi } from 'vitest';
import Authorizer from '@Http/Delivery/Authorizer';
import type { Outgoing } from '@Http/Contract/Hooks';

describe('Authorizer.send should put the scheme before the token', () => {
    it('when the scheme is Token', async () => {
        const send = vi.fn((_request: Outgoing) => Promise.resolve(new Response('ok')));

        await Authorizer.send({ token: () => Promise.resolve('abc'), scheme: 'Token' }, { url: '/me', init: {} }, send);

        const [[sent]] = send.mock.calls;

        expect(new Headers(sent.init.headers).get('Authorization')).toBe('Token abc');
    });
});
