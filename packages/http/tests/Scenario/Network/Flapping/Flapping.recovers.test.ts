/**
 * Scenario C3 · Flapping · invariant: recovers
 *
 * What happens: for a second and a half a server keeps restarting on the same port (a deploy, a crash loop): up for
 * 100 ms, then it drops its connections and the port refuses new ones for 75 ms. The app sends 50 GETs spread over the
 * first second with `retry: { limit: 6, delay: 40 }` (up to 2.5 s of backoff).
 *
 * What must hold: every request ends with data: the refused connections are retried and the client needs no
 * restart.
 *
 * Why: a short outage must look like a slow response to the user, not like an error page.
 *
 * Covers: HTTP-REL-02 · plugins: retry
 */
import { afterAll, beforeAll, describe, expect, it } from 'vitest';
import { createServer, type Server } from 'node:http';
import type { AddressInfo } from 'node:net';
import { http } from '@metapraxis/jext-http';
import { retry } from '@metapraxis/jext-http/retry';

describe('Flapping should reach a server that keeps restarting', () => {
    let server: Server;
    let port: number;
    let flapping = true;
    let restarts = 0;

    beforeAll(async () => {
        server = createServer((_request, response) => {
            response.writeHead(200, { 'Content-Type': 'application/json' }).end('{"ok":true}');
        });
        await new Promise<void>((resolve) => server.listen(0, '127.0.0.1', resolve));
        ({ port } = server.address() as AddressInfo);

        // Up for 100 ms, down for 75 ms, again and again, until the flapping stops
        const restart = (): void => {
            if (!flapping) {
                return;
            }

            restarts += 1;
            server.close(() => setTimeout(() => server.listen(port, '127.0.0.1', () => setTimeout(restart, 100)), 75));
            server.closeAllConnections();
        };

        setTimeout(restart, 100);
        setTimeout(() => (flapping = false), 1500);
    });

    it('when the port refuses connections for half of the time', async () => {
        const api = http.extend({ use: [retry], retry: { limit: 6, delay: 40 } });
        const requests = Array.from({ length: 50 }, async (_, id) => {
            await new Promise((resolve) => setTimeout(resolve, id * 20));

            return api.get<{ ok: boolean }>(`http://127.0.0.1:${port}/items/${id}`);
        });

        const results = await Promise.all(requests);

        const failed = results.filter(({ error }) => error).length;

        console.log(`Flapping: ${restarts} restarts, ${failed} of 50 failed`);
        expect(failed).toBe(0);
    });

    afterAll(async () => {
        flapping = false;
        await new Promise((resolve) => setTimeout(resolve, 200));
        server.closeAllConnections();
        await new Promise((resolve) => server.close(() => resolve(null)));
    });
});
