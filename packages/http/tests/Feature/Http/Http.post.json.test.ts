import { afterAll, beforeAll, describe, expect, it } from 'vitest';
import { createServer, type Server } from 'node:http';
import type { AddressInfo } from 'node:net';
import { http } from '@metapraxis/jext-http';

describe('http should send JSON and decode the JSON answer', () => {
    let server: Server;
    let origin: string;
    let received: { type?: string; body?: string } = {};

    beforeAll(async () => {
        server = createServer((request, response) => {
            let body = '';

            request.setEncoding('utf8').on('data', (chunk: string) => (body += chunk));
            request.on('end', () => {
                received = { type: request.headers['content-type'], body };
                response.writeHead(201, { 'Content-Type': 'application/json' }).end('{"id":7,"name":"Alice"}');
            });
        });

        await new Promise<void>((resolve) => server.listen(0, '127.0.0.1', resolve));
        origin = `http://127.0.0.1:${(server.address() as AddressInfo).port}`;
    });

    it('when an object is posted', async () => {
        const request = http.post<{ id: number; name: string }>(`${origin}/users`).body({ name: 'Alice' });

        const { data } = await request;

        expect(received).toEqual({ type: 'application/json', body: '{"name":"Alice"}' });
        expect(data).toEqual({ id: 7, name: 'Alice' });
    });

    afterAll(async () => {
        server.closeAllConnections();
        await new Promise((resolve) => server.close(resolve));
    });
});
