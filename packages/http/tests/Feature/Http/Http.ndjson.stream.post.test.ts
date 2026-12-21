import { afterAll, beforeAll, describe, expect, it } from 'vitest';
import { createServer, type Server } from 'node:http';
import type { AddressInfo } from 'node:net';
import { http } from '@metapraxis/jext-http';
import { ndjson } from '@metapraxis/jext-http/ndjson';

describe('http.ndjson should send the method, query, headers and body of the stream', () => {
    let server: Server;
    let origin: string;
    let received: { method: string; url: string; accept: string; trace: string; body: string };

    beforeAll(async () => {
        server = createServer((request, response) => {
            let body = '';

            request.on('data', (chunk: Buffer) => {
                body += chunk.toString();
            });
            request.on('end', () => {
                const { method = '', url = '', headers } = request;

                received = { method, url, accept: headers.accept ?? '', trace: String(headers['x-trace']), body };
                response.writeHead(200, { 'Content-Type': 'application/x-ndjson' });
                response.end('{"row":1}\n');
            });
        });

        await new Promise<void>((resolve) => server.listen(0, '127.0.0.1', resolve));
        origin = `http://127.0.0.1:${(server.address() as AddressInfo).port}`;
    });

    it('when the stream has a body, a query and a header', async () => {
        const rows: unknown[] = [];
        const lines = http
            .extend({ baseUrl: origin, use: [ndjson] })
            .ndjson<{ row: number }>('/export')
            .query({ format: 'full' })
            .headers({ 'X-Trace': 'abc' })
            .body({ from: '2026-01-01' });

        for await (const line of lines) {
            rows.push(line);
        }

        expect(rows).toEqual([{ row: 1 }]);
        expect(received).toEqual({
            method: 'POST',
            url: '/export?format=full',
            accept: 'application/x-ndjson',
            trace: 'abc',
            body: '{"from":"2026-01-01"}',
        });
    });

    afterAll(async () => {
        server.closeAllConnections();
        await new Promise((resolve) => server.close(resolve));
    });
});
