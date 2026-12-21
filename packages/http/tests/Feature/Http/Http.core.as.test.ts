import { afterAll, beforeAll, describe, expect, it } from 'vitest';
import { createServer, type Server } from 'node:http';
import type { AddressInfo } from 'node:net';
import { http } from '@metapraxis/jext-http';

describe('http should return an HttpError that names the plugin of the format', () => {
    let server: Server;
    let origin: string;

    beforeAll(async () => {
        server = createServer((_request, response) => {
            response.writeHead(200, { 'Content-Type': 'text/csv' }).end('id\n1');
        });

        await new Promise<void>((resolve) => server.listen(0, '127.0.0.1', resolve));
        origin = `http://127.0.0.1:${(server.address() as AddressInfo).port}`;
    });

    it('when .as() names a format that no installed plugin reads', async () => {
        // The types of the core reject the format: a JavaScript caller can still pass it
        const request = http.get<string[][]>(`${origin}/report`).as('csv' as never);

        const { data, error } = await request;

        expect(data).toBeNull();
        expect(error?.message).toContain('No plugin adds "csv"');
    });

    afterAll(async () => {
        server.closeAllConnections();
        await new Promise((resolve) => server.close(resolve));
    });
});
