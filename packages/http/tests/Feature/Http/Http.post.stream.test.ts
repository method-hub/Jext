import { afterAll, beforeAll, describe, expect, it } from 'vitest';
import { createServer, type Server } from 'node:http';
import type { AddressInfo } from 'node:net';
import { http } from '@metapraxis/jext-http';

describe('Http.post should send a ReadableStream body', () => {
    let server: Server;
    let origin: string;
    let received: string;

    beforeAll(async () => {
        server = createServer((request, response) => {
            let body = '';

            request.on('data', (chunk: Buffer) => {
                body += chunk.toString();
            });
            request.on('end', () => {
                received = body;
                response.writeHead(201, { 'Content-Type': 'application/json' });
                response.end('{"saved":true}');
            });
        });

        await new Promise<void>((resolve) => server.listen(0, '127.0.0.1', resolve));
        origin = `http://127.0.0.1:${(server.address() as AddressInfo).port}`;
    });

    it('when the body is streamed in chunks', async () => {
        const chunks = ['first,', 'second'].map((text) => new TextEncoder().encode(text));
        const body = new ReadableStream<Uint8Array>({
            pull(controller) {
                const chunk = chunks.shift();

                if (chunk) {
                    controller.enqueue(chunk);
                } else {
                    controller.close();
                }
            },
        });
        const request = http.post<{ saved: boolean }>(`${origin}/upload`).body(body);

        const { data, error } = await request;

        expect(error).toBeNull();
        expect(data).toEqual({ saved: true });
        expect(received).toBe('first,second');
    });

    afterAll(async () => {
        server.closeAllConnections();
        await new Promise((resolve) => server.close(resolve));
    });
});
