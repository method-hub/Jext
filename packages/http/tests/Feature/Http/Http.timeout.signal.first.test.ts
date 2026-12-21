import { afterAll, beforeAll, describe, expect, it } from 'vitest';
import { createServer, type Server } from 'node:http';
import type { AddressInfo } from 'node:net';
import { http } from '@metapraxis/jext-http';

describe('http should not name the timeout of an attempt', () => {
    let server: Server;
    let origin: string;

    beforeAll(async () => {
        // Never answers: the request can end only by a timeout
        server = createServer(() => null);

        await new Promise<void>((resolve) => server.listen(0, '127.0.0.1', resolve));
        origin = `http://127.0.0.1:${(server.address() as AddressInfo).port}`;
    });

    it('when the signal of the caller times out before the timeout of the attempt', async () => {
        const request = http.get<unknown>(`${origin}/slow`).timeout(5000).signal(AbortSignal.timeout(50));

        const { error } = await request;

        expect(error?.message).toBe('The request timed out');
    });

    afterAll(async () => {
        server.closeAllConnections();
        await new Promise((resolve) => server.close(resolve));
    });
});
