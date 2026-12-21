/**
 * Scenario D3 · TwoUsers · invariant: no-sharing
 *
 * What happens: one tab, one client with `auth`, `cache` and `dedupe`. Alice is signed in and loads `/me` and
 * `/orders`. She signs out and Bob signs in on the same client; the app changes the token and, as the docs say,
 * calls `clearCache()`. Bob's first requests start while Alice's last ones are still in flight.
 *
 * What must hold: every response Bob gets is Bob's: nothing of Alice comes from the cache or from a shared in-flight
 * request, neither before nor after `clearCache()`.
 *
 * Why: showing one user the orders of another is a data leak, the worst bug a client can have.
 *
 * Covers: HTTP-REL-09, HTTP-REL-10 · plugins: auth, cache, dedupe
 */
import { afterAll, beforeAll, describe, expect, it } from 'vitest';
import { createServer, type Server } from 'node:http';
import type { AddressInfo } from 'node:net';
import { http } from '@metapraxis/jext-http';
import { auth } from '@metapraxis/jext-http/auth';
import { cache } from '@metapraxis/jext-http/cache';
import { dedupe } from '@metapraxis/jext-http/dedupe';

describe('TwoUsers should never get each other data', () => {
    let server: Server;
    let url: string;

    beforeAll(async () => {
        server = createServer((request, response) => {
            const user = (request.headers.authorization ?? '').replace('Bearer ', '');

            setTimeout(() => {
                response
                    .writeHead(200, { 'Content-Type': 'application/json' })
                    .end(JSON.stringify({ user, path: request.url }));
            }, 60);
        });

        await new Promise<void>((resolve) => server.listen(0, '127.0.0.1', resolve));
        url = `http://127.0.0.1:${(server.address() as AddressInfo).port}`;
    });

    it('when Bob signs in on the client while Alice requests are in flight', async () => {
        let token = 'alice';
        const api = http.extend({
            baseUrl: url,
            use: [auth, cache, dedupe],
            auth: { token: () => token },
            cache: { ttl: 60_000 },
            dedupe: true,
        });

        await Promise.all([api.get('/me'), api.get('/orders')]);
        const alicePending = [api.get('/me'), api.get('/orders')];

        token = 'bob';
        const bobBeforeClear = await Promise.all([
            api.get<{ user: string }>('/me'),
            api.get<{ user: string }>('/orders'),
        ]);

        api.clearCache();
        const bobAfterClear = await Promise.all([
            api.get<{ user: string }>('/me'),
            api.get<{ user: string }>('/orders'),
        ]);

        await Promise.all(alicePending);

        const users = [...bobBeforeClear, ...bobAfterClear].map(({ data }) => data?.user);

        console.log(`TwoUsers: Bob saw ${JSON.stringify(users)}`);
        expect(users).toEqual(['bob', 'bob', 'bob', 'bob']);
    });

    afterAll(async () => {
        server.closeAllConnections();
        await new Promise((resolve) => server.close(resolve));
    });
});
