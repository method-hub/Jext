/**
 * Scenario B1 · Stampede · invariant: one-request
 *
 * What happens: a page opens and a thousand widgets ask for the same `/catalog` at the same moment. The server is
 * slow (200 ms), so every call arrives while the first one is still in flight. The client has the `cache` and
 * `dedupe` plugins, as a real application would.
 *
 * What must hold: the server sees exactly one request, and all thousand callers get the data of that one response.
 *
 * Why: without dedupe a page with many widgets multiplies the load on the backend (a stampede).
 *
 * Covers: HTTP-REL-05, HTTP-REL-07 · plugins: cache, dedupe
 */
import { afterAll, beforeAll, describe, expect, it } from 'vitest';
import { createServer, type Server } from 'node:http';
import type { AddressInfo } from 'node:net';
import { http as base } from '@metapraxis/jext-http';
import { cache } from '@metapraxis/jext-http/cache';
import { dedupe } from '@metapraxis/jext-http/dedupe';

describe('Stampede should reach the server once', () => {
    const callers = 1000;
    let server: Server;
    let url: string;
    let hits = 0;

    beforeAll(async () => {
        server = createServer((_request, response) => {
            hits += 1;
            setTimeout(() => {
                response.writeHead(200, { 'Content-Type': 'application/json' });
                response.end(JSON.stringify({ revision: hits }));
            }, 200);
        });

        await new Promise<void>((resolve) => server.listen(0, '127.0.0.1', resolve));
        url = `http://127.0.0.1:${(server.address() as AddressInfo).port}/catalog`;
    });

    it('when a thousand widgets ask for the same catalog at once', async () => {
        const http = base.extend({ use: [cache, dedupe], cache: { ttl: 60_000 } });
        const requests = Array.from({ length: callers }, () => http.get<{ revision: number }>(url).dedupe());

        const results = await Promise.all(requests);

        const revisions = new Set(results.map(({ data }) => data?.revision));

        console.log(`Stampede: ${callers} callers, ${hits} server requests`);
        expect(hits).toBe(1);
        expect([...revisions]).toEqual([1]);
    });

    afterAll(async () => {
        server.closeAllConnections();
        await new Promise((resolve) => server.close(resolve));
    });
});
