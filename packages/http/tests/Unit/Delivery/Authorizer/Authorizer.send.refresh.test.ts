import { describe, expect, it, vi } from 'vitest';
import Authorizer from '@Http/Delivery/Authorizer';
import type { Outgoing } from '@Http/Contract/Hooks';

describe('Authorizer.send should renew the token and send the request again', () => {
    it('when the first answer is 401', async () => {
        let token = 'old';
        const refresh = vi.fn(() => (token = 'new'));
        const send = vi.fn(({ init }: Outgoing) => {
            const fresh = new Headers(init.headers).get('Authorization') === 'Bearer new';

            return Promise.resolve(new Response(fresh ? 'ok' : 'expired', { status: fresh ? 200 : 401 }));
        });

        const response = await Authorizer.send({ token: () => token, refresh }, { url: '/me', init: {} }, send);

        expect(response.status).toBe(200);
        expect(refresh).toHaveBeenCalledTimes(1);
        expect(send).toHaveBeenCalledTimes(2);
    });
});
