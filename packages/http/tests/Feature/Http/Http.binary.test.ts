import { afterAll, beforeAll, describe, expect, it } from 'vitest';
import { createServer, type Server } from 'node:http';
import type { AddressInfo } from 'node:net';
import { http } from '@metapraxis/jext-http';

describe('http should return binary data as an ArrayBuffer', () => {
    let server: Server;
    let origin: string;

    beforeAll(async () => {
        const reply = new Response(new Uint8Array([0, 1, 2]), {
            headers: { 'Content-Type': 'application/octet-stream' },
        });
        const payload = Buffer.from(await reply.arrayBuffer());

        server = createServer((_request, response) => {
            response.writeHead(reply.status, Object.fromEntries(reply.headers));
            response.end(payload);
        });

        await new Promise<void>((resolve) => server.listen(0, '127.0.0.1', resolve));
        origin = `http://127.0.0.1:${(server.address() as AddressInfo).port}`;
    });

    afterAll(async () => {
        server.closeAllConnections();
        await new Promise((resolve) => server.close(resolve));
    });

    it('when Content-Type is application/octet-stream', async () => {
        const { data } = await http.send<ArrayBuffer>(`${origin}/file.bin`);

        expect([...new Uint8Array(data ?? new ArrayBuffer(0))]).toEqual([0, 1, 2]);
    });
});
