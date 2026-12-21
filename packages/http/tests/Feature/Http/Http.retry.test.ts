import { afterAll, beforeAll, describe, expect, it } from 'vitest';
import { createServer, type Server } from 'node:http';
import type { AddressInfo } from 'node:net';
import { http } from '@metapraxis/jext-http';
import { retry } from '@metapraxis/jext-http/retry';

describe('http should decode the answer of the repeated request', () => {
    let server: Server;
    let origin: string;
    let requests = 0;

    beforeAll(async () => {
        server = createServer((_request, response) => {
            requests += 1;

            if (requests === 1) {
                response.writeHead(503, { 'Content-Type': 'application/json' }).end('{"message":"busy"}');
            } else {
                response.writeHead(200, { 'Content-Type': 'application/json' }).end('[{"id":1}]');
            }
        });

        await new Promise<void>((resolve) => server.listen(0, '127.0.0.1', resolve));
        origin = `http://127.0.0.1:${(server.address() as AddressInfo).port}`;
    });

    it('when the first answer is 503 and retry is on', async () => {
        const client = http.extend({ use: [retry] });
        const request = client.get<Array<{ id: number }>>(`${origin}/users`).retry({ limit: 1, delay: 0 });

        const result = await request;

        expect(result).toEqual({ data: [{ id: 1 }], error: null, response: expect.any(Response) as Response });
        expect(requests).toBe(2);
    });

    afterAll(async () => {
        server.closeAllConnections();
        await new Promise((resolve) => server.close(resolve));
    });
});
