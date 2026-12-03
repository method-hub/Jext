import { afterAll, beforeAll, describe, expect, it } from 'vitest';
import { createServer, type Server } from 'node:http';
import type { AddressInfo } from 'node:net';
import { http } from '@metapraxis/jext-http';

describe('http should stop a Request object by its own signal', () => {
    let server: Server;
    let origin: string;

    beforeAll(async () => {
        // Never answers: the request can end only by a signal
        server = createServer(() => null);

        await new Promise<void>((resolve) => server.listen(0, '127.0.0.1', resolve));
        origin = `http://127.0.0.1:${(server.address() as AddressInfo).port}`;
    });

    it('when the client has a timeout and the signal of the Request aborts first', async () => {
        const client = http.extend({ timeout: 5000 });
        const request = new Request(`${origin}/slow`, { signal: AbortSignal.timeout(50) });
        const started = Date.now();

        const { error } = await client.send(request);

        expect(error?.status).toBe(0);
        expect(Date.now() - started).toBeLessThan(2000);
    });

    afterAll(async () => {
        server.closeAllConnections();
        await new Promise((resolve) => server.close(resolve));
    });
});
