import { afterAll, beforeAll, describe, expect, it } from 'vitest';
import { createServer, type Server } from 'node:http';
import type { AddressInfo } from 'node:net';
import { http } from '@metapraxis/jext-http';
import { dedupe } from '@metapraxis/jext-http/dedupe';

describe('http should not share a request between different credentials', () => {
    let server: Server;
    let origin: string;
    let received = 0;

    beforeAll(async () => {
        server = createServer((_request, response) => {
            received += 1;
            setTimeout(() => response.writeHead(200, { 'Content-Type': 'application/json' }).end('{"id":1}'), 20);
        });

        await new Promise<void>((resolve) => server.listen(0, '127.0.0.1', resolve));
        origin = `http://127.0.0.1:${(server.address() as AddressInfo).port}`;
    });

    it('when one request sends cookies and the other omits them', async () => {
        const client = http.extend({ use: [dedupe], dedupe: true });
        const withCookies = client.get(`${origin}/me`).init({ credentials: 'include' });
        const withoutCookies = client.get(`${origin}/me`).init({ credentials: 'omit' });

        const results = await Promise.all([withCookies, withoutCookies]);

        expect(results.map(({ error }) => error)).toEqual([null, null]);
        expect(received).toBe(2);
    });

    afterAll(async () => {
        server.closeAllConnections();
        await new Promise((resolve) => server.close(resolve));
    });
});
