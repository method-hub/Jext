/**
 * Scenario C1 · Slowloris · invariant: timeout
 *
 * What happens: a server is stuck. For some requests it sends the headers and then one byte every 100 ms forever,
 * for others it accepts the connection and sends nothing. The app sends 20 of each with `.timeout(300)`.
 *
 * What must hold: every request ends with an error within 300 ms + 200 ms of margin, and its cause is a
 * `TimeoutError`: the timeout covers the wait for the headers and the reading of the body alike. (The status is 0 when
 * no headers came and 200 when they did.)
 *
 * Why: a timeout that does not cover the body lets one bad backend freeze a page.
 *
 * Covers: HTTP-REL-01, HTTP-RES-03
 */
import { afterAll, beforeAll, describe, expect, it } from 'vitest';
import { createServer, type Server } from 'node:http';
import type { AddressInfo } from 'node:net';
import { http } from '@metapraxis/jext-http';

describe('Slowloris should end every request on time', () => {
    const timers = new Set<NodeJS.Timeout>();
    let server: Server;
    let url: string;

    beforeAll(async () => {
        server = createServer((request, response) => {
            if (request.url?.startsWith('/silent')) {
                return;
            }

            response.writeHead(200, { 'Content-Type': 'text/plain' });
            const timer = setInterval(() => response.write('.'), 100);

            timers.add(timer);
            request.on('close', () => clearInterval(timer));
        });

        await new Promise<void>((resolve) => server.listen(0, '127.0.0.1', resolve));
        url = `http://127.0.0.1:${(server.address() as AddressInfo).port}`;
    });

    it('when the server trickles the body or never answers', async () => {
        const paths = Array.from({ length: 40 }, (_, id) => (id % 2 ? `/silent/${id}` : `/trickle/${id}`));
        const started = performance.now();

        const results = await Promise.all(paths.map((path) => http.get(`${url}${path}`).timeout(300)));

        const elapsed = performance.now() - started;
        const statuses = new Set(results.map(({ error }) => error?.status ?? 'none'));
        const causes = new Set(results.map(({ error }) => (error?.cause as Error | undefined)?.name));

        console.log(`Slowloris: 40 requests ended in ${Math.round(elapsed)} ms`);
        expect(statuses).toEqual(new Set([0, 200]));
        expect(causes).toEqual(new Set(['TimeoutError']));
        expect(elapsed).toBeLessThan(500);
    });

    afterAll(async () => {
        timers.forEach((timer) => clearInterval(timer));
        server.closeAllConnections();
        await new Promise((resolve) => server.close(resolve));
    });
});
