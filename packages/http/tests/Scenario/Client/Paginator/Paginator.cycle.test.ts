/**
 * Scenario H1 · Paginator · invariant: cycle
 *
 * What happens: a buggy API sends a `Link: rel="next"` on page 5 that points back to page 2, so the pages form a
 * loop. The app walks them with `.paginate()` and no `max`, as most code does.
 *
 * What must hold: the walk ends by itself within a second, after the first page it has already seen, and the
 * server answers at most 6 requests.
 *
 * Why: an endless walk hammers the API, fills the memory of the app with the same items and never finishes the
 * screen or the export.
 *
 * Covers: HTTP-REQ-10 · plugins: paginate
 */
import { afterAll, beforeAll, describe, expect, it } from 'vitest';
import { createServer, type Server } from 'node:http';
import type { AddressInfo } from 'node:net';
import { http } from '@metapraxis/jext-http';
import { paginate } from '@metapraxis/jext-http/paginate';

describe('Paginator should stop when the links form a loop', () => {
    let server: Server;
    let url: string;
    let requests = 0;

    beforeAll(async () => {
        server = createServer((request, response) => {
            const page = Number(new URL(request.url ?? '/', 'http://localhost').searchParams.get('page'));
            const next = page === 5 ? 2 : page + 1;

            requests += 1;
            response.writeHead(200, { 'Content-Type': 'application/json', Link: `</feed?page=${next}>; rel="next"` });
            response.end(JSON.stringify([page]));
        });

        await new Promise<void>((resolve) => server.listen(0, '127.0.0.1', resolve));
        url = `http://127.0.0.1:${(server.address() as AddressInfo).port}`;
    });

    it('when page 5 links back to page 2', async () => {
        const api = http.extend({ baseUrl: url, use: [paginate] });
        const walk = async (): Promise<'ended'> => {
            for await (const _page of api.get<number[]>('/feed').query({ page: 1 }).paginate()) {
                if (requests > 1000) {
                    break;
                }
            }

            return 'ended';
        };
        const limit = new Promise<'endless'>((resolve) => setTimeout(() => resolve('endless'), 1000).unref());

        const outcome = await Promise.race([walk(), limit]);

        console.log(`Paginator: ${requests} requests for a loop of 5 pages`);
        expect(outcome).toBe('ended');
        expect(requests).toBeLessThanOrEqual(6);
    });

    afterAll(async () => {
        server.closeAllConnections();
        await new Promise((resolve) => server.close(resolve));
    });
});
