/**
 * Scenario F3 · EarlyExit · invariant: closes
 *
 * What happens: an app opens 100 endless streams, 50 SSE and 50 NDJSON, and leaves each loop with `break` after a
 * different number of events (it found what it needed, the user switched tabs).
 *
 * What must hold: within 500 ms after the last `break` the server sees every one of the 100 connections closed.
 *
 * Why: an endless stream left open after its loop keeps a socket and a server worker busy forever; a browser allows
 * only six connections per origin over HTTP/1.1, so a few leaked streams freeze the page.
 *
 * Covers: HTTP-STR-10, HTTP-STR-07 · plugins: sse, ndjson
 */
import { afterAll, beforeAll, describe, expect, it } from 'vitest';
import { createServer, type Server } from 'node:http';
import type { AddressInfo } from 'node:net';
import { http } from '@metapraxis/jext-http';
import { ndjson } from '@metapraxis/jext-http/ndjson';
import { sse } from '@metapraxis/jext-http/sse';

describe('EarlyExit should close every stream the app leaves', () => {
    let server: Server;
    let url: string;
    let open = 0;

    beforeAll(async () => {
        server = createServer((request, response) => {
            const isSse = request.url?.startsWith('/sse');
            let id = 0;

            open += 1;
            response.writeHead(200, { 'Content-Type': isSse ? 'text/event-stream' : 'application/x-ndjson' });
            const timer = setInterval(() => {
                id += 1;
                response.write(isSse ? `data: ${id}\n\n` : `{"id":${id}}\n`);
            }, 5);

            request.on('close', () => {
                clearInterval(timer);
                open -= 1;
            });
        });

        await new Promise<void>((resolve) => server.listen(0, '127.0.0.1', resolve));
        url = `http://127.0.0.1:${(server.address() as AddressInfo).port}`;
    });

    it('when a hundred endless loops break after a few events each', async () => {
        const api = http.extend({ use: [sse, ndjson] });
        const read = async (index: number): Promise<void> => {
            const stop = (index % 10) + 1;
            const stream = index % 2 ? api.sse(`${url}/sse/${index}`) : api.ndjson(`${url}/ndjson/${index}`);
            let seen = 0;

            for await (const _event of stream) {
                seen += 1;

                if (seen === stop) {
                    break;
                }
            }
        };

        await Promise.all(Array.from({ length: 100 }, (_, index) => read(index)));
        await new Promise((resolve) => setTimeout(resolve, 500));

        console.log(`EarlyExit: ${open} of 100 streams still open on the server`);
        expect(open).toBe(0);
    });

    afterAll(async () => {
        server.closeAllConnections();
        await new Promise((resolve) => server.close(resolve));
    });
});
