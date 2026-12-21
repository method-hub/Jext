import { afterAll, beforeAll, describe, expect, it } from 'vitest';
import { readFileSync } from 'node:fs';
import { createServer, type Server } from 'node:http';
import type { AddressInfo } from 'node:net';
import { join } from 'node:path';
import Bootstrap from '@Http/Bootstrap';
import { csv } from '@metapraxis/jext-http/csv';

const body = readFileSync(join(__dirname, '..', '__fixtures__', 'data.tsv'));

describe('Http.send should return TSV rows from a local server', () => {
    let server: Server;
    let url: string;

    beforeAll(async () => {
        server = createServer((_request, response) => {
            response.writeHead(200, { 'Content-Type': 'text/tab-separated-values' }).end(body);
        });

        await new Promise<void>((resolve) => server.listen(0, '127.0.0.1', resolve));
        url = `http://127.0.0.1:${(server.address() as AddressInfo).port}/report.tsv`;
    });

    it('when Content-Type is text/tab-separated-values', async () => {
        const http = new Bootstrap().init().extend({ use: [csv] });

        const { data } = await http.send<string[][]>(url);

        expect(data).toEqual([
            ['id', 'name'],
            ['1', 'Alice'],
            ['2', 'Bob'],
        ]);
    });

    afterAll(async () => {
        server.closeAllConnections();
        await new Promise((resolve) => server.close(resolve));
    });
});
