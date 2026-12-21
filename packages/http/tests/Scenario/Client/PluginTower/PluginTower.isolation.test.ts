/**
 * Scenario H2 · PluginTower · invariant: isolation
 *
 * What happens: an app builds a tower of five clients with `extend()`: base URL, then headers, then `hooks` that log,
 * then `retry`, then a hook that throws for one path (a bug in app code). Each level adds its own headers. All five
 * clients send requests at the same time.
 *
 * What must hold: each client sends exactly the headers of its own level and of the levels below it; the throwing hook
 * gives a result with an error, never a rejected promise; the lower clients keep working unchanged.
 *
 * Why: clients are shared across an app; a child that changes its parent, or a hook bug that crashes the page, breaks
 * code far away from the change.
 *
 * Covers: HTTP-CLI-01, HTTP-CLI-04, HTTP-CLI-05, HTTP-RES-01 · plugins: hooks, retry
 */
import { afterAll, beforeAll, describe, expect, it } from 'vitest';
import { createServer, type Server } from 'node:http';
import type { AddressInfo } from 'node:net';
import { http } from '@metapraxis/jext-http';
import { hooks } from '@metapraxis/jext-http/hooks';
import { retry } from '@metapraxis/jext-http/retry';

describe('PluginTower should keep every level of extended clients apart', () => {
    let server: Server;
    let url: string;

    beforeAll(async () => {
        server = createServer((request, response) => {
            const levels = Object.keys(request.headers)
                .filter((name) => name.startsWith('x-level-'))
                .sort();

            response.writeHead(200, { 'Content-Type': 'application/json' }).end(JSON.stringify(levels));
        });

        await new Promise<void>((resolve) => server.listen(0, '127.0.0.1', resolve));
        url = `http://127.0.0.1:${(server.address() as AddressInfo).port}`;
    });

    it('when five levels of clients send at once and the top hook throws', async () => {
        const logged: string[] = [];
        const one = http.extend({ baseUrl: url, headers: { 'X-Level-1': 'yes' } });
        const two = one.extend({ headers: { 'X-Level-2': 'yes' } });
        const three = two.extend({
            headers: { 'X-Level-3': 'yes' },
            use: [hooks],
            hooks: {
                beforeRequest: [
                    (request) => {
                        logged.push(request.url instanceof Request ? request.url.url : request.url);

                        return request;
                    },
                ],
            },
        });
        const four = three.extend({ headers: { 'X-Level-4': 'yes' }, use: [retry], retry: 1 });
        const five = four.extend({
            headers: { 'X-Level-5': 'yes' },
            hooks: {
                beforeRequest: [
                    (request) => {
                        if (
                            request.url instanceof Request
                                ? request.url.url.endsWith('/broken')
                                : request.url.endsWith('/broken')
                        ) {
                            throw new Error('a bug in the hook');
                        }

                        return request;
                    },
                ],
            },
        });
        const clients = [one, two, three, four, five];

        const results = await Promise.all([
            ...clients.map((client) => client.get<string[]>('/levels')),
            five.get('/broken'),
        ]);

        const levels = results.slice(0, 5).map(({ data }) => data);
        const expected = clients.map((_client, index) =>
            Array.from({ length: index + 1 }, (_level, level) => `x-level-${level + 1}`)
        );

        expect(levels).toEqual(expected);
        expect(results[5].data).toBeNull();
        expect(results[5].error).not.toBeNull();
    });

    afterAll(async () => {
        server.closeAllConnections();
        await new Promise((resolve) => server.close(resolve));
    });
});
