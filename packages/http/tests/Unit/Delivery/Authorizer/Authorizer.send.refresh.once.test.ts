import { describe, expect, it, vi } from 'vitest';
import Authorizer from '@Http/Delivery/Authorizer';
import type { Outgoing } from '@Http/Contract/Hooks';

describe('Authorizer.send should renew the token once for every request that got a 401 at the same time', () => {
    it('when three requests get a 401 together', async () => {
        let token = 'old';
        const refresh = vi.fn(async () => {
            await new Promise((resolve) => setTimeout(resolve, 10));
            token = 'new';
        });
        const auth = { token: () => token, refresh };
        const send = ({ init }: Outgoing): Promise<Response> => {
            const fresh = new Headers(init.headers).get('Authorization') === 'Bearer new';

            return Promise.resolve(new Response(null, { status: fresh ? 200 : 401 }));
        };
        const request = { url: '/me', init: {} };

        const responses = await Promise.all([1, 2, 3].map(() => Authorizer.send(auth, request, send)));

        expect(responses.map((response) => response.status)).toEqual([200, 200, 200]);
        expect(refresh).toHaveBeenCalledTimes(1);
    });
});
