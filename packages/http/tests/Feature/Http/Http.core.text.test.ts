import { afterAll, beforeAll, describe, expect, it } from 'vitest';
import { createServer, type Server } from 'node:http';
import type { AddressInfo } from 'node:net';
import { http } from '@metapraxis/jext-http';

describe('http should return the body as text', () => {
    let server: Server;
    let origin: string;

    beforeAll(async () => {
        server = createServer((request, response) => {
            const type = new URL(request.url ?? '/', 'http://localhost').searchParams.get('type') ?? 'text/plain';

            response.writeHead(200, { 'Content-Type': type }).end('id,name\n1,Alice');
        });

        await new Promise<void>((resolve) => server.listen(0, '127.0.0.1', resolve));
        origin = `http://127.0.0.1:${(server.address() as AddressInfo).port}`;
    });

    it.each(['text/csv', 'application/xml', 'application/x-ndjson', 'application/x-www-form-urlencoded', 'text/html'])(
        'when Content-Type is %s and no plugin is installed',
        async (type) => {
            const request = http.get<string>(`${origin}/data`).query({ type });

            const { data } = await request;

            expect(data).toBe('id,name\n1,Alice');
        }
    );

    afterAll(async () => {
        server.closeAllConnections();
        await new Promise((resolve) => server.close(resolve));
    });
});
