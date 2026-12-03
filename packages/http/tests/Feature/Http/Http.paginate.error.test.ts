import { afterAll, beforeAll, describe, expect, it } from 'vitest';
import { createServer, type Server } from 'node:http';
import type { AddressInfo } from 'node:net';
import { http } from '@metapraxis/jext-http';
import { paginate } from '@metapraxis/jext-http/paginate';
import type { Result } from '@metapraxis/jext-http';

describe('http should give the error of a failed page and end the walk', () => {
    let server: Server;
    let origin: string;
    let requests = 0;

    beforeAll(async () => {
        server = createServer((request, response) => {
            requests += 1;

            if (request.url === '/users?page=2') {
                response.writeHead(503, { 'Content-Type': 'application/json' }).end('{"error":"busy"}');

                return;
            }

            response
                .writeHead(200, { 'Content-Type': 'application/json', Link: '</users?page=2>; rel="next"' })
                .end('["user 1"]');
        });

        await new Promise<void>((resolve) => server.listen(0, '127.0.0.1', resolve));
        origin = `http://127.0.0.1:${(server.address() as AddressInfo).port}`;
    });

    it('when the second page answers 503', async () => {
        const api = http.extend({ use: [paginate], baseUrl: origin });
        const results: Array<Result<string[]>> = [];

        for await (const result of api.get<string[]>('/users').paginate()) {
            results.push(result);
        }

        expect(results.map(({ data }) => data)).toEqual([['user 1'], null]);
        expect(results[1].error?.status).toBe(503);
        expect(results[1].error?.data).toEqual({ error: 'busy' });
        expect(requests).toBe(2);
    });

    afterAll(async () => {
        server.closeAllConnections();
        await new Promise((resolve) => server.close(resolve));
    });
});
