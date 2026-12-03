import { afterAll, beforeAll, describe, expect, it } from 'vitest';
import { createServer, type Server } from 'node:http';
import type { AddressInfo } from 'node:net';
import { http } from '@metapraxis/jext-http';
import { retry } from '@metapraxis/jext-http/retry';

describe('http should return the 503 of a POST without repeating it', () => {
    let server: Server;
    let origin: string;
    let requests = 0;

    beforeAll(async () => {
        server = createServer((request, response) => {
            requests += 1;
            request.resume().on('end', () => {
                response.writeHead(503, { 'Content-Type': 'application/json' }).end('{"message":"busy"}');
            });
        });

        await new Promise<void>((resolve) => server.listen(0, '127.0.0.1', resolve));
        origin = `http://127.0.0.1:${(server.address() as AddressInfo).port}`;
    });

    it('when retry is on for a POST', async () => {
        const client = http.extend({ use: [retry] });
        const request = client
            .post<unknown, { message: string }>(`${origin}/orders`)
            .body({ sum: 100 })
            .retry({ limit: 2, delay: 0 });

        const { error } = await request;

        expect(error?.status).toBe(503);
        expect(error?.data).toEqual({ message: 'busy' });
        expect(requests).toBe(1);
    });

    afterAll(async () => {
        server.closeAllConnections();
        await new Promise((resolve) => server.close(resolve));
    });
});
