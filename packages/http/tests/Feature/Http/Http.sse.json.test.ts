import { afterAll, beforeAll, describe, expect, it } from 'vitest';
import { createServer, type Server } from 'node:http';
import type { AddressInfo } from 'node:net';
import { http } from '@metapraxis/jext-http';
import { sse } from '@metapraxis/jext-http/sse';

describe('http should parse the data of a POST stream as JSON', () => {
    let server: Server;
    let origin: string;
    let received: { method?: string; authorization?: string; body?: string } = {};

    beforeAll(async () => {
        server = createServer((request, response) => {
            let body = '';

            request.setEncoding('utf8').on('data', (chunk: string) => (body += chunk));
            request.on('end', () => {
                received = { method: request.method, authorization: request.headers.authorization, body };
                response.writeHead(200, { 'Content-Type': 'text/event-stream' });
                response.write('data: {"delta":"Hel"}\n\n');
                response.end('data: {"delta":"lo"}\n\n');
            });
        });

        await new Promise<void>((resolve) => server.listen(0, '127.0.0.1', resolve));
        origin = `http://127.0.0.1:${(server.address() as AddressInfo).port}`;
    });

    it('when a chat prompt is posted with a token', async () => {
        const client = http.extend({ use: [sse] });
        let text = '';

        for await (const { data } of client
            .sse(`${origin}/chat`)
            .headers({ Authorization: 'Bearer t' })
            .body({ prompt: 'Hi' })
            .json<{ delta: string }>()) {
            text += data.delta;
        }

        expect(text).toBe('Hello');
        expect(received).toEqual({ method: 'POST', authorization: 'Bearer t', body: '{"prompt":"Hi"}' });
    });

    afterAll(async () => {
        server.closeAllConnections();
        await new Promise((resolve) => server.close(resolve));
    });
});
