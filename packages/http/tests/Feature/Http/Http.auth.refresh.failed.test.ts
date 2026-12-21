import { afterAll, beforeAll, describe, expect, it } from 'vitest';
import { createServer, type Server } from 'node:http';
import type { AddressInfo } from 'node:net';
import { http } from '@metapraxis/jext-http';
import { auth } from '@metapraxis/jext-http/auth';

describe('http should return an error with status 401 and the error of refresh as cause', () => {
    let server: Server;
    let origin: string;

    beforeAll(async () => {
        server = createServer((_request, response) => {
            response.writeHead(401, { 'Content-Type': 'application/json' }).end('{"error":"expired"}');
        });

        await new Promise<void>((resolve) => server.listen(0, '127.0.0.1', resolve));
        origin = `http://127.0.0.1:${(server.address() as AddressInfo).port}`;
    });

    it('when refresh rejects because the session ended', async () => {
        const ended = new Error('The session ended');
        const api = http.extend({
            use: [auth],
            baseUrl: origin,
            auth: { token: () => 'old', refresh: () => Promise.reject(ended) },
        });

        const { error } = await api.get('/me');

        expect(error?.status).toBe(401);
        expect(error?.message).toBe('The token could not be refreshed after a 401 response');
        expect(error?.cause).toBe(ended);
    });

    afterAll(async () => {
        server.closeAllConnections();
        await new Promise((resolve) => server.close(resolve));
    });
});
