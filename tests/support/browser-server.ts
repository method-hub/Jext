import { createServer, type IncomingMessage, type ServerResponse } from 'node:http';
import type { AddressInfo } from 'node:net';
import type { Plugin } from 'vite';

/**
 * @summary Answers the routes of the browser scenarios: a stream of lines and a cross-origin server.
 * @description `/__test/scenario/lines?count=N` writes N NDJSON lines, 20 ms apart. `/__test/scenario/origin` gives
 * the origin of a second server on another port: its `/open` answers with CORS allowed and a header it does not
 * expose, its `/closed` without any CORS header.
 * @param other - The origin of the second server.
 * @param request - The request.
 * @param response - The response.
 */
function scenario(other: string, request: IncomingMessage, response: ServerResponse): void {
    const url = new URL(request.url ?? '/', 'http://localhost');

    if (url.pathname === '/origin') {
        response.writeHead(200, { 'Content-Type': 'application/json' }).end(JSON.stringify({ origin: other }));

        return;
    }

    const count = Number(url.searchParams.get('count') ?? 10);
    let line = 0;

    response.writeHead(200, { 'Content-Type': 'application/x-ndjson' });
    const timer = setInterval(() => {
        response.write(`{"line":${line}}\n`);
        line += 1;

        if (line === count) {
            clearInterval(timer);
            response.end();
        }
    }, 20);

    request.on('close', () => clearInterval(timer));
}

/**
 * Test server of the browser tests. A browser cannot start a `node:http` server, so the Vite server that serves the
 * tests answers on `/__test/echo` itself, on the same origin (no CORS).
 *
 * By default the answer is JSON describing the request: `{ method, path, headers, received }`, where `received` is
 * the number of body bytes. Query parameters change it: `status` sets the status, `type` the Content-Type and `body`
 * the body sent back instead of the description. `/__test/scenario/*` serves the browser scenarios (see `scenario`).
 *
 * @returns A Vite plugin that adds the route.
 */
export default function browserServer(): Plugin {
    return {
        name: 'jext-browser-test-server',
        configureServer(server) {
            // The other origin of the browser scenarios: the same host on another port
            const other = createServer((request, response) => {
                const cors = request.url === '/open' ? { 'Access-Control-Allow-Origin': '*' } : {};

                response.writeHead(200, { 'Content-Type': 'application/json', 'X-Total': '42', ...cors });
                response.end('{"other":true}');
            });
            let origin = '';

            other.listen(0, () => (origin = `http://localhost:${(other.address() as AddressInfo).port}`));
            server.httpServer?.on('close', () => other.close());
            server.middlewares.use('/__test/scenario', (request: IncomingMessage, response: ServerResponse) =>
                scenario(origin, request, response)
            );
            server.middlewares.use('/__test/echo', (request: IncomingMessage, response: ServerResponse) => {
                let received = 0;

                request.on('data', (chunk: Buffer) => {
                    received += chunk.length;
                });
                request.on('end', () => {
                    const url = new URL(request.url ?? '/', 'http://localhost');
                    const status = Number(url.searchParams.get('status') ?? 200);
                    const type = url.searchParams.get('type') ?? 'application/json';
                    const body =
                        url.searchParams.get('body') ??
                        JSON.stringify({
                            method: request.method,
                            path: url.pathname,
                            headers: request.headers,
                            received,
                        });

                    response.writeHead(status, { 'Content-Type': type }).end(body);
                });
            });
        },
    };
}
