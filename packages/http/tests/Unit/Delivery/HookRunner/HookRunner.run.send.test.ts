import { describe, expect, it, vi } from 'vitest';
import type { Outgoing } from '@Http/Contract/Hooks';
import HookRunner from '@Http/Delivery/HookRunner';

describe('HookRunner.run should send the request the beforeRequest hooks return and give the response to afterResponse', () => {
    it('when a hook changes the request', async () => {
        const signed: Outgoing = {
            url: 'https://api.example.com/users',
            init: { headers: { Authorization: 'token' } },
        };
        const response = new Response('ok');
        const send = vi.fn<(request: Outgoing) => Promise<Response>>().mockResolvedValue(response);
        const after = vi.fn<(response: Response, request: Outgoing) => undefined>();
        const hooks = { beforeRequest: [(): Outgoing => signed], afterResponse: [after] };

        const received = await HookRunner.run([hooks], { url: 'https://api.example.com/users', init: {} }, send);

        expect(received).toBe(response);
        expect(send).toHaveBeenCalledWith(signed);
        expect(after).toHaveBeenCalledWith(response, signed);
    });
});
