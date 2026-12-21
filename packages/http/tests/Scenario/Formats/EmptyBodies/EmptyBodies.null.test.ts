/**
 * Scenario E4 · EmptyBodies · invariant: null
 *
 * What happens: a REST backend answers without a body in every legal way: 204 after a DELETE, 205, 304 to a
 * conditional GET, a HEAD, and a 200 or 201 with `Content-Type: application/json` and `Content-Length: 0`.
 *
 * What must hold: each 2xx ends with `data: null` and `error: null`, and the 304 with an `HttpError` of status 304
 * whose `data` is `null` (a status outside 2xx is an error, HTTP-RES-02); never a JSON parse error.
 *
 * Why: "Unexpected end of JSON input" on a successful DELETE is one of the most common bug reports of HTTP clients.
 *
 * Covers: HTTP-FMT-03, HTTP-RES-02
 */
import { afterAll, beforeAll, describe, expect, it } from 'vitest';
import { createServer, type Server } from 'node:http';
import type { AddressInfo } from 'node:net';
import { http } from '@metapraxis/jext-http';

describe('EmptyBodies should give null for every response without a body', () => {
    let server: Server;
    let url: string;

    beforeAll(async () => {
        server = createServer((request, response) => {
            const status = Number(request.url?.split('/').pop());

            response
                .writeHead(status, { 'Content-Type': 'application/json', 'Content-Length': '0', ETag: '"v1"' })
                .end();
        });

        await new Promise<void>((resolve) => server.listen(0, '127.0.0.1', resolve));
        url = `http://127.0.0.1:${(server.address() as AddressInfo).port}`;
    });

    it.each([
        ['DELETE', 204],
        ['POST', 205],
        ['GET', 304],
        ['HEAD', 200],
        ['GET', 200],
        ['POST', 201],
    ])('when %s gets a %i without a body', async (method, status) => {
        const request = http.send(`${url}/status/${status}`, { method, headers: { 'If-None-Match': '"v1"' } });

        const { data, error } = await request;

        expect(data).toBeNull();
        expect(error === null ? null : { status: error.status, data: error.data }).toEqual(
            status === 304 ? { status: 304, data: null } : null
        );
    });

    afterAll(async () => {
        server.closeAllConnections();
        await new Promise((resolve) => server.close(resolve));
    });
});
