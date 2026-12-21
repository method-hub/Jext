/**
 * Scenario C2 · Chaos · invariant: never-rejects
 *
 * What happens: the network breaks in every way a client meets: the connection is reset before the answer, the port
 * is closed, the body stops before its Content-Length, the server answers with bytes that are not HTTP, the
 * connection closes in the middle of the headers.
 *
 * What must hold: every request resolves (never rejects) with `{ data: null, error }`. The status is 0 when no
 * response came; a body cut after the headers keeps the status of its headers.
 *
 * Why: `send()` never throws is the main promise of the API; one rejected promise is an unhandled rejection in the
 * app.
 *
 * Covers: HTTP-RES-01, HTTP-RES-03
 */
import { afterAll, beforeAll, describe, expect, it } from 'vitest';
import { createServer, type Server } from 'node:net';
import type { AddressInfo } from 'node:net';
import { http } from '@metapraxis/jext-http';

describe('Chaos should give an error result for every broken connection', () => {
    let server: Server;
    let url: string;
    let closedPort: string;

    beforeAll(async () => {
        // A raw TCP server: it can break the HTTP exchange anywhere
        server = createServer((socket) => {
            socket.once('data', (chunk) => {
                const [, path] = chunk.toString().split(' ');

                if (path === '/reset') {
                    socket.resetAndDestroy();
                } else if (path === '/short-body') {
                    socket.end(
                        'HTTP/1.1 200 OK\r\nContent-Type: application/json\r\nContent-Length: 100\r\n\r\n{"id":'
                    );
                } else if (path === '/garbage') {
                    socket.end('\x00\x01\x02 not http at all\r\n\r\n');
                } else if (path === '/half-headers') {
                    socket.end('HTTP/1.1 200 OK\r\nContent-Ty');
                }
            });
        });

        const closed = createServer();

        await new Promise<void>((resolve) => closed.listen(0, '127.0.0.1', resolve));
        closedPort = String((closed.address() as AddressInfo).port);
        await new Promise((resolve) => closed.close(resolve));
        await new Promise<void>((resolve) => server.listen(0, '127.0.0.1', resolve));
        url = `http://127.0.0.1:${(server.address() as AddressInfo).port}`;
    });

    it.each(['/reset', '/short-body', '/garbage', '/half-headers', 'closed-port'])(
        'when the path is %s',
        async (path) => {
            const target = path === 'closed-port' ? `http://127.0.0.1:${closedPort}/` : `${url}${path}`;

            const result = await http.get(target);

            expect(result.data).toBeNull();
            expect(result.error).toHaveProperty('name', 'HttpError');
            expect(result.error?.status).toBe(path === '/short-body' ? 200 : 0);
        }
    );

    afterAll(async () => {
        await new Promise((resolve) => server.close(resolve));
    });
});
