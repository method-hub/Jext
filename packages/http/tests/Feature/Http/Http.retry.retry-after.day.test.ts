import { afterAll, beforeAll, describe, expect, it } from 'vitest';
import { createServer, type Server } from 'node:http';
import type { AddressInfo } from 'node:net';
import { http } from '@metapraxis/jext-http';
import { retry } from '@metapraxis/jext-http/retry';

describe('http should give the 503 at once without waiting', () => {
    let server: Server;
    let origin: string;
    let count = 0;

    beforeAll(async () => {
        server = createServer((_request, response) => {
            count += 1;
            response.writeHead(503, { 'Retry-After': '86400' }).end();
        });

        await new Promise<void>((resolve) => server.listen(0, '127.0.0.1', resolve));
        origin = `http://127.0.0.1:${(server.address() as AddressInfo).port}`;
    });

    it('when Retry-After asks to come back in a day', async () => {
        const client = http.extend({ use: [retry] });
        const request = client.get(`${origin}/busy`).retry(1);
        const started = Date.now();

        const { error } = await request;

        expect(error?.status).toBe(503);
        expect(count).toBe(1);
        expect(Date.now() - started).toBeLessThan(1000);
    });

    afterAll(async () => {
        server.closeAllConnections();
        await new Promise((resolve) => server.close(resolve));
    });
});
