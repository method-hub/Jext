import { afterAll, beforeAll, describe, expect, it } from 'vitest';
import { createServer, type Server } from 'node:http';
import type { AddressInfo } from 'node:net';
import { http } from '@metapraxis/jext-http';
import { ndjson } from '@metapraxis/jext-http/ndjson';

describe('http.ndjson should send a ReadableStream body', () => {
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
                response.writeHead(200, { 'Content-Type': 'application/x-ndjson' });
                response.end('{"row":1}\n');
            });
        });

        await new Promise<void>((resolve) => server.listen(0, '127.0.0.1', resolve));
        origin = `http://127.0.0.1:${(server.address() as AddressInfo).port}`;
    });

    it('when the body of the stream is a ReadableStream', async () => {
        const rows: unknown[] = [];
        const body = new ReadableStream<Uint8Array>({
            start(controller) {
                controller.enqueue(new TextEncoder().encode('{"query":"all"}'));
                controller.close();
            },
        });
        const lines = http
            .extend({ use: [ndjson] })
            .ndjson<{ row: number }>(`${origin}/export`)
            .body(body);

        for await (const line of lines) {
            rows.push(line);
        }

        expect(rows).toEqual([{ row: 1 }]);
        expect(received).toBe('{"query":"all"}');
    });

    afterAll(async () => {
        server.closeAllConnections();
        await new Promise((resolve) => server.close(resolve));
    });
});
