import { afterAll, beforeAll, describe, expect, it } from 'vitest';
import { createServer, type Server } from 'node:http';
import type { AddressInfo } from 'node:net';
import { http } from '@metapraxis/jext-http';
import { paginate } from '@metapraxis/jext-http/paginate';

describe('http should end the walk of pages when their links form a loop', () => {
    let server: Server;
    let origin: string;
    let requests = 0;

    beforeAll(async () => {
        // Page 5 links back to page 2
        server = createServer((request, response) => {
            const page = Number(new URL(request.url ?? '/', 'http://localhost').searchParams.get('page'));
            const nextPage = page === 5 ? 2 : page + 1;

            requests += 1;
            response.writeHead(200, {
                'Content-Type': 'application/json',
                Link: `</feed?page=${nextPage}>; rel="next"`,
            });
            response.end(JSON.stringify([page]));
        });

        await new Promise<void>((resolve) => server.listen(0, '127.0.0.1', resolve));
        origin = `http://127.0.0.1:${(server.address() as AddressInfo).port}`;
    });

    it('when page 5 links back to page 2', async () => {
        const api = http.extend({ baseUrl: origin, use: [paginate] });
        const pages = api.get<number[]>('/feed').query({ page: 1 }).paginate();
        const items: number[] = [];

        for await (const { data } of pages) {
            items.push(...(data ?? []));

            // Without the guard against loops the walk never ends: stop the test instead
            if (items.length > 10) {
                break;
            }
        }

        expect(items).toEqual([1, 2, 3, 4, 5]);
        expect(requests).toBe(5);
    });

    afterAll(async () => {
        server.closeAllConnections();
        await new Promise((resolve) => server.close(resolve));
    });
});
