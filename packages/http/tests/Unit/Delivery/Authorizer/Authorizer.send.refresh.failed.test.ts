import { describe, expect, it, vi } from 'vitest';
import Authorizer from '@Http/Delivery/Authorizer';
import type { Outgoing } from '@Http/Contract/Hooks';

describe('Authorizer.send should throw an HttpError with status 401 and the error of refresh as cause', () => {
    it('when refresh rejects', async () => {
        const failure = new Error('session ended');
        const send = vi.fn((_request: Outgoing) => Promise.resolve(new Response(null, { status: 401 })));
        const auth = { token: () => 'abc', refresh: () => Promise.reject(failure) };

        const sending = Authorizer.send(auth, { url: '/me', init: {} }, send);

        await expect(sending).rejects.toMatchObject({
            name: 'HttpError',
            message: 'The token could not be refreshed after a 401 response',
            status: 401,
            cause: failure,
        });
        expect(send).toHaveBeenCalledTimes(1);
    });
});
