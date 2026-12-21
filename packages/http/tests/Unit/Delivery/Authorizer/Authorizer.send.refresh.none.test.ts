import { describe, expect, it, vi } from 'vitest';
import Authorizer from '@Http/Delivery/Authorizer';
import type { Outgoing } from '@Http/Contract/Hooks';

describe('Authorizer.send should return the 401 as it is', () => {
    it('when there is no refresh', async () => {
        const send = vi.fn((_request: Outgoing) => Promise.resolve(new Response(null, { status: 401 })));

        const response = await Authorizer.send({ token: () => 'abc' }, { url: '/me', init: {} }, send);

        expect(response.status).toBe(401);
        expect(send).toHaveBeenCalledTimes(1);
    });
});
