/**
 * Scenario D4 · Mock · invariant: no-network
 *
 * What happens: a prototype runs on `mock()` routes for the users API, while a real server stands on the same origin
 * (the developer forgot to switch it off). The app calls mocked routes with every method, and also routes nobody
 * mocked.
 *
 * What must hold: the real server receives no request at all: a mocked route answers from memory, and an unmocked
 * one ends with an error naming the route instead of going to the network.
 *
 * Why: a mock that leaks to the network sends test data to a real backend, or makes a test pass against production.
 *
 * Covers: HTTP-CLI-11 · plugins: mock
 */
import { afterAll, beforeAll, describe, expect, it } from 'vitest';
import { createServer, type Server } from 'node:http';
import type { AddressInfo } from 'node:net';
import { http } from '@metapraxis/jext-http';
import { mock } from '@metapraxis/jext-http/mock';

describe('Mock should never reach the network', () => {
    let server: Server;
    let url: string;
    let hits = 0;

    beforeAll(async () => {
        server = createServer((_request, response) => {
            hits += 1;
            response.writeHead(200, { 'Content-Type': 'application/json' }).end('{"real":true}');
        });

        await new Promise<void>((resolve) => server.listen(0, '127.0.0.1', resolve));
        url = `http://127.0.0.1:${(server.address() as AddressInfo).port}`;
    });

    it('when mocked and unmocked routes are called with every method', async () => {
        const api = http.extend({
            baseUrl: url,
            use: [
                mock({
                    'GET /users': [{ id: 1 }],
                    'GET /users/:id': ({ params }) => ({ id: Number(params.id) }),
                    'POST /users': ({ request }) => request.json(),
                    'DELETE /users/:id': () => new Response(null, { status: 204 }),
                }),
            ],
        });
        const mocked = [
            api.get('/users'),
            api.get('/users/7'),
            api.post('/users').body({ id: 2 }),
            api.delete('/users/7'),
        ];
        const unmocked = [api.get('/orders'), api.put('/users/7').body({}), api.get(`${url}/users/extra/path`)];

        const results = await Promise.all([...mocked, ...unmocked]);

        console.log(`Mock: ${hits} requests reached the real server`);
        expect(hits).toBe(0);
        expect(results.slice(0, 4).map(({ error }) => error)).toEqual([null, null, null, null]);
        expect(results.slice(4).map(({ error }) => error?.status)).toEqual([0, 0, 0]);
    });

    afterAll(async () => {
        server.closeAllConnections();
        await new Promise((resolve) => server.close(resolve));
    });
});
