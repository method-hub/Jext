/**
 * Scenario H1 · Paginator · invariant: walk
 *
 * What happens: an export walks 300 pages of 20 items by the `Link` header, with `retry: 2`. On the way the server
 * drops the connection on page 37 and answers page 120 with a 429 and `Retry-After: 0`, once each.
 *
 * What must hold: the app gets the 6 000 items exactly once and in order, and the walk ends after the last page,
 * which has no `next` link.
 *
 * Why: an export that loses a page on a hiccup, or repeats one, produces a wrong report that looks complete.
 *
 * Covers: HTTP-REQ-10, HTTP-REL-02 · plugins: paginate, retry
 */
import { afterAll, beforeAll, describe, expect, it } from 'vitest';
import { createServer, type Server } from 'node:http';
import type { AddressInfo } from 'node:net';
import { http } from '@metapraxis/jext-http';
import { paginate } from '@metapraxis/jext-http/paginate';
import { retry } from '@metapraxis/jext-http/retry';

describe('Paginator should walk every page once through failures', () => {
    const pages = 300;
    const failed = new Set<number>();
    let server: Server;
    let url: string;

    beforeAll(async () => {
        server = createServer((request, response) => {
            const page = Number(new URL(request.url ?? '/', 'http://localhost').searchParams.get('page'));

            if (page === 37 && !failed.has(page)) {
                failed.add(page);
                response.socket?.destroy();

                return;
            }

            if (page === 120 && !failed.has(page)) {
                failed.add(page);
                response.writeHead(429, { 'Retry-After': '0' }).end();

                return;
            }

            const first = (page - 1) * 20;
            const items = Array.from({ length: 20 }, (_, index) => first + index);
            const link = page < pages ? { Link: `</export?page=${page + 1}>; rel="next"` } : {};

            response.writeHead(200, { 'Content-Type': 'application/json', ...link }).end(JSON.stringify(items));
        });

        await new Promise<void>((resolve) => server.listen(0, '127.0.0.1', resolve));
        url = `http://127.0.0.1:${(server.address() as AddressInfo).port}`;
    });

    it('when one page drops the connection and another gets a 429', async () => {
        const api = http.extend({ baseUrl: url, use: [paginate, retry], retry: { limit: 2, delay: 5 } });
        const items: number[] = [];
        const errors: unknown[] = [];

        for await (const { data, error } of api.get<number[]>('/export').query({ page: 1 }).paginate()) {
            items.push(...(data ?? []));
            errors.push(...(error ? [error] : []));
        }

        console.log(`Paginator: ${items.length} items, ${errors.length} errors`);
        expect(errors).toEqual([]);
        expect(items).toEqual(Array.from({ length: pages * 20 }, (_, index) => index));
    });

    afterAll(async () => {
        server.closeAllConnections();
        await new Promise((resolve) => server.close(resolve));
    });
});
