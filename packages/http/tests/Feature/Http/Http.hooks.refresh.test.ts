import { afterAll, beforeAll, describe, expect, it } from 'vitest';
import { createServer, type Server } from 'node:http';
import type { AddressInfo } from 'node:net';
import { http } from '@metapraxis/jext-http';
import { hooks } from '@metapraxis/jext-http/hooks';

describe('http should repeat a request with a fresh token from a hook', () => {
    let server: Server;
    let origin: string;
    let requests = 0;

    beforeAll(async () => {
        server = createServer((request, response) => {
            requests += 1;
            const fresh = request.headers.authorization === 'Bearer fresh';

            response
                .writeHead(fresh ? 200 : 401, { 'Content-Type': 'application/json' })
                .end(fresh ? '{"id":1}' : '{"error":"expired"}');
        });

        await new Promise<void>((resolve) => server.listen(0, '127.0.0.1', resolve));
        origin = `http://127.0.0.1:${(server.address() as AddressInfo).port}`;
    });

    it('when the first answer is 401 and the afterResponse hook sends the request again', async () => {
        const client = http.extend({
            use: [hooks],
            headers: { Authorization: 'Bearer old' },
            hooks: {
                afterResponse: [
                    (response, { url, init }) => {
                        if (response.status !== 401) {
                            return response;
                        }

                        const headers = new Headers(init.headers);

                        headers.set('Authorization', 'Bearer fresh');

                        return globalThis.fetch(url, { ...init, headers });
                    },
                ],
            },
        });

        const result = await client.get<{ id: number }>(`${origin}/me`);

        expect(result).toEqual({ data: { id: 1 }, error: null, response: expect.any(Response) as Response });
        expect(requests).toBe(2);
    });

    afterAll(async () => {
        server.closeAllConnections();
        await new Promise((resolve) => server.close(resolve));
    });
});
