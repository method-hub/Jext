import { afterAll, beforeAll, describe, expect, it } from 'vitest';
import { createServer, type Server } from 'node:http';
import type { AddressInfo } from 'node:net';
import { http } from '@metapraxis/jext-http';

describe('http should name the same-origin plugin and send nothing', () => {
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

    it('when sameOrigin is on without the plugin, as JavaScript can pass it', async () => {
        const options = { baseUrl: origin, sameOrigin: true } as never;
        const api = http.extend(options);

        const { error } = await api.get('/users/1');

        expect(error?.status).toBe(0);
        expect(error?.message).toContain('No plugin adds "sameOrigin"');
        expect(requests).toBe(0);
    });

    afterAll(async () => {
        server.closeAllConnections();
        await new Promise((resolve) => server.close(resolve));
    });
});
