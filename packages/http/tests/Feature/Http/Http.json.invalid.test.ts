import { afterAll, beforeAll, describe, expect, it } from 'vitest';
import { createServer, type Server } from 'node:http';
import type { AddressInfo } from 'node:net';
import { http } from '@metapraxis/jext-http';
import HttpError from '@Http/Error/HttpError';

describe('http should return an HttpError', () => {
    let server: Server;
    let origin: string;

    beforeAll(async () => {
        const reply = new Response('{"id":', { headers: { 'Content-Type': 'application/json' } });
        const payload = Buffer.from(await reply.arrayBuffer());

        server = createServer((_request, response) => {
            response.writeHead(reply.status, Object.fromEntries(reply.headers));
            response.end(payload);
        });

        await new Promise<void>((resolve) => server.listen(0, '127.0.0.1', resolve));
        origin = `http://127.0.0.1:${(server.address() as AddressInfo).port}`;
    });

    it('when Content-Type is application/json and the body is not JSON', async () => {
        const { data, error } = await http.send<{ id: number }>(`${origin}/data`);

        expect(data).toBeNull();
        expect(error).toBeInstanceOf(HttpError);
        expect(error?.status).toBe(200);
        expect(error?.cause).toHaveProperty('name', 'SyntaxError');
    });

    afterAll(async () => {
        server.closeAllConnections();
        await new Promise((resolve) => server.close(resolve));
    });
});
