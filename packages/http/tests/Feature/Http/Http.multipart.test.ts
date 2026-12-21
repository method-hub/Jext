import { afterAll, beforeAll, describe, expect, it } from 'vitest';
import { createServer, type Server } from 'node:http';
import type { AddressInfo } from 'node:net';
import { http } from '@metapraxis/jext-http';
import { form } from '@metapraxis/jext-http/form';

describe('http should return FormData', () => {
    let server: Server;
    let origin: string;

    beforeAll(async () => {
        const fields = new FormData();

        fields.append('name', 'Alice');
        const reply = new Response(fields);
        const payload = Buffer.from(await reply.arrayBuffer());

        server = createServer((_request, response) => {
            response.writeHead(reply.status, Object.fromEntries(reply.headers));
            response.end(payload);
        });

        await new Promise<void>((resolve) => server.listen(0, '127.0.0.1', resolve));
        origin = `http://127.0.0.1:${(server.address() as AddressInfo).port}`;
    });

    it('when Content-Type is multipart/form-data', async () => {
        const client = http.extend({ use: [form] });

        const { data } = await client.send<FormData>(`${origin}/multipart`);

        expect(data?.get('name')).toBe('Alice');
    });

    afterAll(async () => {
        server.closeAllConnections();
        await new Promise((resolve) => server.close(resolve));
    });
});
