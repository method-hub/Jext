import { afterAll, beforeAll, describe, expect, it } from 'vitest';
import { createServer, type Server } from 'node:http';
import type { AddressInfo } from 'node:net';
import { http } from '@metapraxis/jext-http';
import { retry } from '@metapraxis/jext-http/retry';

describe('http should give the error status without repeating the request', () => {
    let server: Server;
    let origin: string;
    let count = 0;

    beforeAll(async () => {
        server = createServer((_request, response) => {
            count += 1;
            response.writeHead(503, { 'Retry-After': '99999999' }).end();
        });

        await new Promise<void>((resolve) => server.listen(0, '127.0.0.1', resolve));
        origin = `http://127.0.0.1:${(server.address() as AddressInfo).port}`;
    });

    it('when Retry-After asks to wait longer than a timer holds, beyond the ceiling of 60 s', async () => {
        const client = http.extend({ use: [retry] });
        const request = client.get(`${origin}/busy`).retry(1);

        const { error } = await request;

        expect(error?.status).toBe(503);
        expect(count).toBe(1);
    });

    afterAll(async () => {
        server.closeAllConnections();
        await new Promise((resolve) => server.close(resolve));
    });
});
