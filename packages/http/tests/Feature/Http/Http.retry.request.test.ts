import { afterAll, beforeAll, describe, expect, it } from 'vitest';
import { createServer, type Server } from 'node:http';
import type { AddressInfo } from 'node:net';
import { http } from '@metapraxis/jext-http';
import { retry } from '@metapraxis/jext-http/retry';

describe('http should repeat a Request object with its body', () => {
    let server: Server;
    let origin: string;
    const bodies: string[] = [];

    beforeAll(async () => {
        server = createServer((request, response) => {
            const chunks: Buffer[] = [];

            request.on('data', (chunk: Buffer) => chunks.push(chunk));
            request.on('end', () => {
                bodies.push(Buffer.concat(chunks).toString());
                const status = bodies.length === 1 ? 503 : 200;

                response.writeHead(status, { 'Content-Type': 'application/json' }).end('{"saved":true}');
            });
        });

        await new Promise<void>((resolve) => server.listen(0, '127.0.0.1', resolve));
        origin = `http://127.0.0.1:${(server.address() as AddressInfo).port}`;
    });

    it('when the first attempt got a 503', async () => {
        const client = http.extend({ use: [retry] });
        const request = new Request(`${origin}/orders/1`, { method: 'PUT', body: '{"id":1}' });

        const { data, error } = await client.send<{ saved: boolean }>(request, {}, { retry: { limit: 1, delay: 0 } });

        expect(error).toBeNull();
        expect(data).toEqual({ saved: true });
        expect(bodies).toEqual(['{"id":1}', '{"id":1}']);
    });

    afterAll(async () => {
        server.closeAllConnections();
        await new Promise((resolve) => server.close(resolve));
    });
});
