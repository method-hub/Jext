import { afterAll, beforeAll, describe, expect, it } from 'vitest';
import { createServer, type Server } from 'node:http';
import type { AddressInfo } from 'node:net';
import { http } from '@metapraxis/jext-http';
import { charset } from '@metapraxis/jext-http/charset';

describe('http should read a UTF-8 body as it is', () => {
    let server: Server;
    let origin: string;

    beforeAll(async () => {
        const payload = Buffer.from('Привет', 'utf8');

        server = createServer((_request, response) => {
            response.writeHead(200, { 'Content-Type': 'text/plain; charset=UTF-8' });
            response.end(payload);
        });

        await new Promise<void>((resolve) => server.listen(0, '127.0.0.1', resolve));
        origin = `http://127.0.0.1:${(server.address() as AddressInfo).port}`;
    });

    it('when Content-Type names utf-8', async () => {
        const client = http.extend({ use: [charset] });

        const { data } = await client.get<string>(`${origin}/hello.txt`);

        expect(data).toEqual('Привет');
    });

    afterAll(async () => {
        server.closeAllConnections();
        await new Promise((resolve) => server.close(resolve));
    });
});
