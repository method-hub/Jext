import { afterAll, beforeAll, describe, expect, it } from 'vitest';
import { createServer, type Server } from 'node:http';
import type { AddressInfo } from 'node:net';
import { http } from '@metapraxis/jext-http';
import { dedupe } from '@metapraxis/jext-http/dedupe';

describe('http should not share a request between different timeouts', () => {
    let server: Server;
    let origin: string;
    let received = 0;

    beforeAll(async () => {
        server = createServer((_request, response) => {
            received += 1;
            setTimeout(() => response.writeHead(200, { 'Content-Type': 'application/json' }).end('{"id":1}'), 100);
        });

        await new Promise<void>((resolve) => server.listen(0, '127.0.0.1', resolve));
        origin = `http://127.0.0.1:${(server.address() as AddressInfo).port}`;
    });

    it('when a short timeout and a long one ask for the same URL at once', async () => {
        const client = http.extend({ use: [dedupe], dedupe: true });
        const short = client.get<{ id: number }>(`${origin}/me`).timeout(20);
        const long = client.get<{ id: number }>(`${origin}/me`).timeout(5000);

        const [first, second] = await Promise.all([short, long]);

        expect(first.error?.message).toBe('The request timed out after 20 ms');
        expect(second.data).toEqual({ id: 1 });
        expect(received).toBe(2);
    });

    afterAll(async () => {
        server.closeAllConnections();
        await new Promise((resolve) => server.close(resolve));
    });
});
