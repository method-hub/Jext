import { describe, expect, it, vi } from 'vitest';
import Authorizer from '@Http/Delivery/Authorizer';
import type { Outgoing } from '@Http/Contract/Hooks';

describe('Authorizer.send should leave a request with its own Authorization as it is', () => {
    it('when the request sets Authorization and gets a 401', async () => {
        const token = vi.fn(() => 'abc');
        const refresh = vi.fn();
        const send = vi.fn((_request: Outgoing) => Promise.resolve(new Response(null, { status: 401 })));
        const request = { url: '/me', init: { headers: { Authorization: 'Basic dXNlcjpwYXNz' } } };

        const response = await Authorizer.send({ token, refresh }, request, send);

        expect(response.status).toBe(401);
        expect(send).toHaveBeenCalledWith(request);
        expect(token).not.toHaveBeenCalled();
        expect(refresh).not.toHaveBeenCalled();
    });
});
