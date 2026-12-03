import { afterAll, beforeAll, describe, expect, it } from 'vitest';
import { createServer, type Server } from 'node:http';
import type { AddressInfo } from 'node:net';
import { http } from '@metapraxis/jext-http';
import { auth } from '@metapraxis/jext-http/auth';
import { hooks } from '@metapraxis/jext-http/hooks';

describe('http should let the hooks see the signed request', () => {
    let server: Server;
    let origin: string;

    beforeAll(async () => {
        server = createServer((_request, response) => {
            response.writeHead(200, { 'Content-Type': 'application/json' }).end('{"id":1}');
        });

        await new Promise<void>((resolve) => server.listen(0, '127.0.0.1', resolve));
        origin = `http://127.0.0.1:${(server.address() as AddressInfo).port}`;
    });

    it('when both the auth and the hooks plugins are installed', async () => {
        const seen: Array<string | null> = [];
        const api = http.extend({
            use: [auth, hooks],
            baseUrl: origin,
            auth: { token: () => 'abc' },
            hooks: {
                beforeRequest: [
                    (request) => {
                        seen.push(new Headers(request.init.headers).get('Authorization'));

                        return request;
                    },
                ],
            },
        });

        await api.get('/me');

        expect(seen).toEqual(['Bearer abc']);
    });

    afterAll(async () => {
        server.closeAllConnections();
        await new Promise((resolve) => server.close(resolve));
    });
});
