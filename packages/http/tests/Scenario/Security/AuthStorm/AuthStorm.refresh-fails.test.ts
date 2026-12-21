/**
 * Scenario D1 · AuthStorm · invariant: refresh-fails
 *
 * What happens: the session is revoked. 50 parallel requests get a 401, the app's `refresh()` calls the auth server,
 * which answers 500 the first time and 401 the second time; the token stays invalid.
 *
 * What must hold: every request ends with a 401 error, the server sees at most two requests per call (the first one
 * and one repeat), and no request is still pending after a second: there is no refresh loop.
 *
 * Why: a client that keeps renewing a revoked session hammers the auth server and never shows the sign-in page.
 *
 * Covers: HTTP-CLI-10 · plugins: auth
 */
import { afterAll, beforeAll, describe, expect, it } from 'vitest';
import { createServer, type Server } from 'node:http';
import type { AddressInfo } from 'node:net';
import { http } from '@metapraxis/jext-http';
import { auth } from '@metapraxis/jext-http/auth';

describe('AuthStorm should stop when the token cannot be renewed', () => {
    let server: Server;
    let url: string;
    let requests = 0;

    beforeAll(async () => {
        server = createServer((_request, response) => {
            requests += 1;
            response.writeHead(401, { 'Content-Type': 'application/json' }).end('{"message":"revoked"}');
        });

        await new Promise<void>((resolve) => server.listen(0, '127.0.0.1', resolve));
        url = `http://127.0.0.1:${(server.address() as AddressInfo).port}`;
    });

    it('when refresh fails with a 500 and then a 401', async () => {
        let attempt = 0;
        const refresh = async (): Promise<void> => {
            attempt += 1;
            await new Promise((resolve) => setTimeout(resolve, 20));

            throw new Error(attempt === 1 ? 'auth server: 500' : 'auth server: 401');
        };
        const api = http.extend({ use: [auth], auth: { token: () => 'revoked', refresh } });
        const calls = Array.from({ length: 50 }, (_, id) => api.get(`${url}/widgets/${id}`));
        const limit = new Promise<'hung'>((resolve) => setTimeout(() => resolve('hung'), 1000).unref());

        const outcome = await Promise.race([Promise.all(calls), limit]);

        console.log(`AuthStorm: ${attempt} refresh call(s), ${requests} requests for 50 calls`);
        expect(outcome).not.toBe('hung');
        expect(new Set((outcome as Awaited<(typeof calls)[number]>[]).map(({ error }) => error?.status))).toEqual(
            new Set([401])
        );
        expect(requests).toBeLessThanOrEqual(100);
    });

    afterAll(async () => {
        server.closeAllConnections();
        await new Promise((resolve) => server.close(resolve));
    });
});
