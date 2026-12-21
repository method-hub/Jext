/**
 * Scenario B3 · RetryStorm · invariant: attempts
 *
 * What happens: a backend is overloaded and answers half of all requests with 503 (a seeded generator decides which).
 * The app sends 200 GETs with `retry: { limit: 2 }` and 50 POSTs at the same time.
 *
 * What must hold: no GET reaches the server more than 3 times (1 + 2 retries), and every POST reaches it exactly
 * once: a POST is not repeated, because it may already have created something.
 *
 * Why: retries that multiply without a bound turn a slow backend into a dead one, and a repeated POST creates
 * duplicates (two orders, two payments).
 *
 * Covers: HTTP-REL-02, HTTP-REL-03 · plugins: retry · seed: 2024
 */
import { afterAll, beforeAll, describe, expect, it } from 'vitest';
import { createServer, type Server } from 'node:http';
import type { AddressInfo } from 'node:net';
import { http } from '@metapraxis/jext-http';
import { retry } from '@metapraxis/jext-http/retry';

describe('RetryStorm should bound the attempts and never repeat a POST', () => {
    const attempts = new Map<string, number>();
    let seed = 2024;
    let server: Server;
    let url: string;

    beforeAll(async () => {
        // mulberry32: the same seed gives the same failures in every run
        const random = (): number => {
            seed = (seed + 0x6d2b79f5) | 0;
            let value = Math.imul(seed ^ (seed >>> 15), 1 | seed);

            value = (value + Math.imul(value ^ (value >>> 7), 61 | value)) ^ value;

            return ((value ^ (value >>> 14)) >>> 0) / 4294967296;
        };

        server = createServer((request, response) => {
            const key = `${request.method} ${request.url}`;

            attempts.set(key, (attempts.get(key) ?? 0) + 1);
            request.resume();
            request.on('end', () => {
                if (random() < 0.5) {
                    response.writeHead(503).end();

                    return;
                }

                response.writeHead(200, { 'Content-Type': 'application/json' }).end('{"ok":true}');
            });
        });

        await new Promise<void>((resolve) => server.listen(0, '127.0.0.1', resolve));
        url = `http://127.0.0.1:${(server.address() as AddressInfo).port}`;
    });

    it('when half of all answers are 503', async () => {
        const api = http.extend({ use: [retry], retry: { limit: 2, delay: 5 } });
        const gets = Array.from({ length: 200 }, (_, id) => api.get(`${url}/items/${id}`));
        const posts = Array.from({ length: 50 }, (_, id) => api.post(`${url}/orders/${id}`).body({ id }));

        await Promise.all([...gets, ...posts]);

        const getAttempts = [...attempts].filter(([key]) => key.startsWith('GET')).map(([, value]) => value);
        const postAttempts = [...attempts].filter(([key]) => key.startsWith('POST')).map(([, value]) => value);
        const total = [...attempts.values()].reduce((sum, value) => sum + value, 0);

        console.log(`RetryStorm: ${total} requests for 250 calls`);
        expect(Math.max(...getAttempts)).toBeLessThanOrEqual(3);
        expect(new Set(postAttempts)).toEqual(new Set([1]));
    });

    afterAll(async () => {
        server.closeAllConnections();
        await new Promise((resolve) => server.close(resolve));
    });
});
