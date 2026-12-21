import { afterAll, beforeAll, describe, expect, it } from 'vitest';
import { createServer, type Server } from 'node:http';
import type { AddressInfo } from 'node:net';
import { http } from '@metapraxis/jext-http';
import { sameOrigin } from '@metapraxis/jext-http/same-origin';

describe('http should not send the headers of the client to another origin', () => {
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

    it('when sameOrigin is on and the URL leads to another origin', async () => {
        const api = http.extend({
            use: [sameOrigin],
            baseUrl: `${origin}/api`,
            headers: { Authorization: 'Bearer t' },
            sameOrigin: true,
        });
        const other = `http://localhost:${new URL(origin).port}/collect`;

        const { data, error } = await api.get(other);

        expect(data).toBeNull();
        expect(error?.status).toBe(0);
        expect(error?.message).toBe(
            `The URL ${other} leads to another origin than baseUrl, and sameOrigin is on: it was not sent`
        );
        expect(requests).toBe(0);
    });

    afterAll(async () => {
        server.closeAllConnections();
        await new Promise((resolve) => server.close(resolve));
    });
});
