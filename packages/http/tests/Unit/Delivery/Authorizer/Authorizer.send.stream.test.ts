import { describe, expect, it, vi } from 'vitest';
import Authorizer from '@Http/Delivery/Authorizer';
import type { Outgoing } from '@Http/Contract/Hooks';

describe('Authorizer.send should not send the request again', () => {
    it('when its body is a ReadableStream, which cannot be read twice', async () => {
        const refresh = vi.fn();
        const send = vi.fn((_request: Outgoing) => Promise.resolve(new Response(null, { status: 401 })));
        const body = new ReadableStream({ start: (controller) => controller.close() });

        const response = await Authorizer.send(
            { token: () => 'abc', refresh },
            { url: '/upload', init: { body } },
            send
        );

        expect(response.status).toBe(401);
        expect(refresh).not.toHaveBeenCalled();
        expect(send).toHaveBeenCalledTimes(1);
    });
});
