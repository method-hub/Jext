import { afterAll, beforeAll, describe, expect, it } from 'vitest';
import { readFileSync } from 'node:fs';
import { createServer, type Server } from 'node:http';
import type { AddressInfo } from 'node:net';
import { join } from 'node:path';
import Bootstrap from '@Http/Bootstrap';
import { xml } from '@metapraxis/jext-http/xml';

const body = readFileSync(join(__dirname, '..', '__fixtures__', 'icon.svg'));

describe('Http.send should return SVG parsed as XML from a local server', () => {
    let server: Server;
    let url: string;

    beforeAll(async () => {
        server = createServer((_request, response) => {
            response.writeHead(200, { 'Content-Type': 'image/svg+xml' }).end(body);
        });

        await new Promise<void>((resolve) => server.listen(0, '127.0.0.1', resolve));
        url = `http://127.0.0.1:${(server.address() as AddressInfo).port}/icon.svg`;
    });

    it('when Content-Type is image/svg+xml', async () => {
        const http = new Bootstrap().init().extend({ use: [xml] });

        const { data } = await http.send<{ svg: unknown }>(url);

        expect(data).toHaveProperty('svg');
    });

    afterAll(async () => {
        server.closeAllConnections();
        await new Promise((resolve) => server.close(resolve));
    });
});
