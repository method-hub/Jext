import { describe, expect, it, vi } from 'vitest';
import Authorizer from '@Http/Delivery/Authorizer';
import type { Outgoing } from '@Http/Contract/Hooks';

describe('Authorizer.send should send the request again without a renewal', () => {
    it('when the token changed while the request was in flight', async () => {
        let token = 'old';
        const refresh = vi.fn();
        const send = vi.fn(({ init }: Outgoing) => {
            const fresh = new Headers(init.headers).get('Authorization') === 'Bearer new';

            // Someone else renewed the token while this request was on its way
            token = 'new';

            return Promise.resolve(new Response(null, { status: fresh ? 200 : 401 }));
        });

        const response = await Authorizer.send({ token: () => token, refresh }, { url: '/me', init: {} }, send);

        expect(response.status).toBe(200);
        expect(refresh).not.toHaveBeenCalled();
    });
});
