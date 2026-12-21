import { afterAll, beforeAll, describe, expect, it } from 'vitest';
import { createServer, type Server } from 'node:http';
import type { AddressInfo } from 'node:net';
import { http } from '@metapraxis/jext-http';
import { binary } from '@metapraxis/jext-http/binary';

describe('http should return a PDF as a Blob', () => {
    let server: Server;
    let origin: string;

    beforeAll(async () => {
        const reply = new Response('%PDF-1.4', { headers: { 'Content-Type': 'application/pdf' } });
        const payload = Buffer.from(await reply.arrayBuffer());

        server = createServer((_request, response) => {
            response.writeHead(reply.status, Object.fromEntries(reply.headers));
            response.end(payload);
        });

        await new Promise<void>((resolve) => server.listen(0, '127.0.0.1', resolve));
        origin = `http://127.0.0.1:${(server.address() as AddressInfo).port}`;
    });

    it('when Content-Type is application/pdf', async () => {
        const client = http.extend({ use: [binary] });

        const { data } = await client.send<Blob>(`${origin}/document.pdf`);

        expect(data).toBeInstanceOf(Blob);
    });

    afterAll(async () => {
        server.closeAllConnections();
        await new Promise((resolve) => server.close(resolve));
    });
});
