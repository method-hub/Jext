/**
 * Scenario D1 · AuthStorm · invariant: one-refresh
 *
 * What happens: an app wakes from sleep with an expired token, and 50 widgets send their requests at once. Every
 * request gets a 401. Renewing the token takes 80 ms on the server.
 *
 * What must hold: `refresh()` runs exactly once, every request is repeated with the new token and ends with data, and
 * the server sees 100 requests: 50 with the old token, 50 with the new one.
 *
 * Why: 50 parallel renewals overload the auth server, and with rotating refresh tokens all but the first one fail and
 * log the user out.
 *
 * Covers: HTTP-CLI-10 · plugins: auth
 */
import { afterAll, beforeAll, describe, expect, it } from 'vitest';
import { createServer, type Server } from 'node:http';
import type { AddressInfo } from 'node:net';
import { http } from '@metapraxis/jext-http';
import { auth } from '@metapraxis/jext-http/auth';

describe('AuthStorm should renew the token once for parallel 401s', () => {
    const seen: string[] = [];
    let server: Server;
    let url: string;

    beforeAll(async () => {
        server = createServer((request, response) => {
            const token = request.headers.authorization ?? '';

            seen.push(token);

            if (token !== 'Bearer fresh') {
                response.writeHead(401, { 'Content-Type': 'application/json' }).end('{"message":"expired"}');

                return;
            }

            response.writeHead(200, { 'Content-Type': 'application/json' }).end(JSON.stringify({ url: request.url }));
        });

        await new Promise<void>((resolve) => server.listen(0, '127.0.0.1', resolve));
        url = `http://127.0.0.1:${(server.address() as AddressInfo).port}`;
    });

    it('when fifty requests get a 401 at the same moment', async () => {
        let token = 'expired';
        let refreshes = 0;
        const refresh = async (): Promise<void> => {
            refreshes += 1;
            await new Promise((resolve) => setTimeout(resolve, 80));
            token = 'fresh';
        };
        const api = http.extend({ use: [auth], auth: { token: () => token, refresh } });
        const requests = Array.from({ length: 50 }, (_, id) => api.get<{ url: string }>(`${url}/widgets/${id}`));

        const results = await Promise.all(requests);

        console.log(`AuthStorm: ${refreshes} refresh, ${seen.length} requests`);
        expect(refreshes).toBe(1);
        expect(results.filter(({ error }) => error)).toEqual([]);
        expect(seen.filter((value) => value === 'Bearer expired')).toHaveLength(50);
        expect(seen.filter((value) => value === 'Bearer fresh')).toHaveLength(50);
    });

    afterAll(async () => {
        server.closeAllConnections();
        await new Promise((resolve) => server.close(resolve));
    });
});
