/**
 * Scenario B4 · FanOut · invariant: isolation
 *
 * What happens: a dashboard loads 10 panels at once; each panel is a group of 20 requests sent with
 * `api.allSettled(requests, { limit: 5, signal })`. Some requests of every group fail with 500. The user closes panel
 * 3 while it loads, which aborts its signal.
 *
 * What must hold: every request of panel 3 ends with an error, and every other panel gets all 20 results: 200s as
 * data, 500s as errors. Aborting one group touches no other group.
 *
 * Why: closing one panel must not blank the rest of the page.
 *
 * Covers: HTTP-CLI-12, HTTP-REL-04 · plugins: queue
 */
import { afterAll, beforeAll, describe, expect, it } from 'vitest';
import { createServer, type Server } from 'node:http';
import type { AddressInfo } from 'node:net';
import { http } from '@metapraxis/jext-http';
import { queue } from '@metapraxis/jext-http/queue';

describe('FanOut should keep the groups of requests apart', () => {
    let server: Server;
    let url: string;

    beforeAll(async () => {
        server = createServer((request, response) => {
            const id = Number(request.url?.split('/').pop());
            const status = id % 7 === 0 ? 500 : 200;

            setTimeout(() => {
                response.writeHead(status, { 'Content-Type': 'application/json' }).end(JSON.stringify({ id }));
            }, 20);
        });

        await new Promise<void>((resolve) => server.listen(0, '127.0.0.1', resolve));
        url = `http://127.0.0.1:${(server.address() as AddressInfo).port}`;
    });

    it('when one of ten groups is aborted while all of them load', async () => {
        const api = http.extend({ use: [queue] });
        const closed = new AbortController();
        const panels = Array.from({ length: 10 }, (_, panel) => {
            const requests = Array.from({ length: 20 }, (_request, item) =>
                api.get<{ id: number }>(`${url}/panels/${panel}/${item}`)
            );

            return api.allSettled(requests, panel === 3 ? { limit: 5, signal: closed.signal } : { limit: 5 });
        });

        setTimeout(() => closed.abort(), 30);
        const results = await Promise.all(panels);

        const [, , , closedPanel] = results;
        const others = results.filter((_, panel) => panel !== 3);
        const expected = Array.from({ length: 20 }, (_, item) => (item % 7 === 0 ? 'error' : 'data'));

        expect(closedPanel.every(({ error }) => error !== null)).toBe(true);
        others.forEach((panel) => expect(panel.map(({ error }) => (error ? 'error' : 'data'))).toEqual(expected));
    });

    afterAll(async () => {
        server.closeAllConnections();
        await new Promise((resolve) => server.close(resolve));
    });
});
