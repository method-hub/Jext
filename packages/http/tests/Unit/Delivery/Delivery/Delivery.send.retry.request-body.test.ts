import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import Delivery from '@Http/Delivery/Delivery';
import FetchTransport from '@Http/Transport/FetchTransport';

describe('Delivery.send should send the body of a Request object again on a retry', () => {
    const bodies: string[] = [];

    beforeEach(() => {
        vi.spyOn(globalThis, 'fetch').mockImplementation(async (input) => {
            bodies.push(await (input as Request).text());

            return new Response(null, { status: bodies.length === 1 ? 503 : 200 });
        });
    });

    it('when the first attempt got a 503', async () => {
        const request = new Request('https://api.example.com/orders/1', { method: 'PUT', body: 'x' });
        const options = { retry: { limit: 1, delay: 0 } };

        const response = await Delivery.send({ url: request, init: {} }, options, new FetchTransport());

        expect(response.status).toBe(200);
        expect(bodies).toEqual(['x', 'x']);
    });

    afterEach(() => vi.restoreAllMocks());
});
