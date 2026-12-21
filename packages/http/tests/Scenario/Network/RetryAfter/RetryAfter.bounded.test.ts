/**
 * Scenario C4 · RetryAfter · invariant: bounded
 *
 * What happens: a misconfigured proxy answers 503 with a `Retry-After` the client cannot sensibly honour: a day in
 * seconds, a date a year ahead, a date in the past, garbage. The app uses `retry(1)` and a user who waits a few
 * seconds at most.
 *
 * What must hold: each request ends within 2 seconds: a wait longer than a sensible ceiling is not slept through (the
 * request fails with the 503 or is retried at once), a date in the past or garbage gives the normal backoff.
 *
 * Why: a request that sleeps for a day looks like a hung app, and nothing in the result says why.
 *
 * Covers: HTTP-REL-02 · plugins: retry
 */
import { afterAll, beforeAll, describe, expect, it } from 'vitest';
import { createServer, type Server } from 'node:http';
import type { AddressInfo } from 'node:net';
import { http } from '@metapraxis/jext-http';
import { retry } from '@metapraxis/jext-http/retry';

describe('RetryAfter should not hold a request longer than a sensible ceiling', () => {
    const year = 365 * 86_400_000;
    const headers: Record<string, string> = {
        '/day': '86400',
        '/next-year': new Date(Date.now() + year).toUTCString(),
        '/past': new Date(Date.now() - 86_400_000).toUTCString(),
        '/garbage': 'soon, maybe',
    };
    const seen = new Set<string>();
    let server: Server;
    let url: string;

    beforeAll(async () => {
        server = createServer((request, response) => {
            const path = request.url ?? '';

            if (seen.has(path)) {
                response.writeHead(200, { 'Content-Type': 'application/json' }).end('{"ok":true}');

                return;
            }

            seen.add(path);
            response.writeHead(503, { 'Retry-After': headers[path] }).end();
        });

        await new Promise<void>((resolve) => server.listen(0, '127.0.0.1', resolve));
        url = `http://127.0.0.1:${(server.address() as AddressInfo).port}`;
    });

    it.each(Object.keys(headers))('when Retry-After of %s is sent', async (path) => {
        const api = http.extend({ use: [retry] });
        const limit = new Promise<'hung'>((resolve) => setTimeout(() => resolve('hung'), 2000).unref());

        const outcome = await Promise.race([api.get(`${url}${path}`).retry(1), limit]);

        expect(outcome).not.toBe('hung');
    });

    afterAll(async () => {
        server.closeAllConnections();
        await new Promise((resolve) => server.close(resolve));
    });
});
