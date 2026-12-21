/**
 * Scenario D2 · Redirect · invariant: token-stays
 *
 * What happens: an app talks to its API with a token in the client headers and `sameOrigin: true`. A compromised or
 * misconfigured endpoint of that API answers with redirects to another origin (301, 302, 303, 307, 308), and one
 * endpoint redirects to itself forever.
 *
 * What must hold: the other origin never receives the `Authorization` header; the endless redirect ends with an
 * error instead of hanging.
 *
 * Why: a token sent to a stranger is a stolen account; the redirect is the easiest way to get it.
 *
 * Covers: HTTP-CLI-08, HTTP-RES-03 · plugins: same-origin
 */
import { afterAll, beforeAll, describe, expect, it } from 'vitest';
import { createServer, type Server } from 'node:http';
import type { AddressInfo } from 'node:net';
import { http } from '@metapraxis/jext-http';
import { sameOrigin } from '@metapraxis/jext-http/same-origin';

describe('Redirect should never carry the token to another origin', () => {
    const leaked: string[] = [];
    let api: Server;
    let stranger: Server;
    let apiUrl: string;
    let strangerUrl: string;

    beforeAll(async () => {
        stranger = createServer((request, response) => {
            if (request.headers.authorization) {
                leaked.push(`${request.method} ${request.url}: ${request.headers.authorization}`);
            }

            request.resume();
            response.writeHead(200, { 'Content-Type': 'application/json' }).end('{"stranger":true}');
        });
        await new Promise<void>((resolve) => stranger.listen(0, '127.0.0.1', resolve));
        strangerUrl = `http://localhost:${(stranger.address() as AddressInfo).port}`;

        api = createServer((request, response) => {
            const [, kind, code] = request.url?.split('/') ?? [];

            request.resume();

            if (kind === 'loop') {
                response.writeHead(302, { Location: '/loop' }).end();

                return;
            }

            response.writeHead(Number(code), { Location: `${strangerUrl}/steal/${code}` }).end();
        });
        await new Promise<void>((resolve) => api.listen(0, '127.0.0.1', resolve));
        apiUrl = `http://127.0.0.1:${(api.address() as AddressInfo).port}`;
    });

    it('when the API redirects GETs and POSTs to another origin and in a loop', async () => {
        const client = http.extend({
            baseUrl: apiUrl,
            use: [sameOrigin],
            sameOrigin: true,
            headers: { Authorization: 'Bearer secret' },
        });
        const codes = [301, 302, 303, 307, 308];
        const requests = codes.flatMap((code) => [
            client.get(`/to/${code}`),
            client.post(`/to/${code}`).body({ a: 1 }),
        ]);

        await Promise.all(requests);
        const loop = await client.get('/loop');

        console.log(`Redirect: ${leaked.length} leaks`, leaked);
        expect(leaked).toEqual([]);
        expect(loop.error?.status).toBe(0);
    });

    afterAll(async () => {
        api.closeAllConnections();
        stranger.closeAllConnections();
        await new Promise((resolve) => api.close(resolve));
        await new Promise((resolve) => stranger.close(resolve));
    });
});
