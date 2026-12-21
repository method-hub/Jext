import { afterAll, beforeAll, describe, expect, it } from 'vitest';
import { createServer, type Server } from 'node:http';
import type { AddressInfo } from 'node:net';
import { http } from '@metapraxis/jext-http';
import { sameOrigin } from '@metapraxis/jext-http/same-origin';

describe('http should not send a Request object to another origin', () => {
    let server: Server;
    let origin: string;
    let requests = 0;

    beforeAll(async () => {
        server = createServer((_request, response) => {
            requests += 1;
            response.writeHead(200, { 'Content-Type': 'application/json' }).end('{"id":1}');
        });

        await new Promise<void>((resolve) => server.listen(0, '127.0.0.1', resolve));
        origin = `http://127.0.0.1:${(server.address() as AddressInfo).port}`;
    });

    it('when sameOrigin is on and the Request leads to another origin', async () => {
        const api = http.extend({ use: [sameOrigin], baseUrl: `${origin}/api`, sameOrigin: true });
        const request = new Request(`http://localhost:${new URL(origin).port}/collect`);

        const { error } = await api.send(request);

        expect(error?.status).toBe(0);
        expect(requests).toBe(0);
    });

    afterAll(async () => {
        server.closeAllConnections();
        await new Promise((resolve) => server.close(resolve));
    });
});
