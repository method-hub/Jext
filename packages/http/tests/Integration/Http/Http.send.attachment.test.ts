import { afterAll, beforeAll, describe, expect, it } from 'vitest';
import { readFileSync } from 'node:fs';
import { createServer, type Server } from 'node:http';
import type { AddressInfo } from 'node:net';
import { join } from 'node:path';
import Bootstrap from '@Http/Bootstrap';
import { binary } from '@metapraxis/jext-http/binary';

const body = readFileSync(join(__dirname, '..', '__fixtures__', 'data.csv'));

describe('Http.send should return a Blob from a local server', () => {
    let server: Server;
    let url: string;

    beforeAll(async () => {
        server = createServer((_request, response) => {
            response
                .writeHead(200, {
                    'Content-Type': 'text/csv',
                    'Content-Disposition': 'attachment; filename="data.csv"',
                })
                .end(body);
        });

        await new Promise<void>((resolve) => server.listen(0, '127.0.0.1', resolve));
        url = `http://127.0.0.1:${(server.address() as AddressInfo).port}/download`;
    });

    it('when Content-Disposition is attachment', async () => {
        const http = new Bootstrap().init().extend({ use: [binary] });

        const { data } = await http.send<Blob>(url);

        expect(data).toBeInstanceOf(Blob);
        expect(await data?.text()).toBe(body.toString());
    });

    afterAll(async () => {
        server.closeAllConnections();
        await new Promise((resolve) => server.close(resolve));
    });
});
