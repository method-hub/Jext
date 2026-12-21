import { afterAll, beforeAll, describe, expect, it } from 'vitest';
import { readFileSync } from 'node:fs';
import { createServer, type Server } from 'node:http';
import type { AddressInfo } from 'node:net';
import { join } from 'node:path';
import Bootstrap from '@Http/Bootstrap';
import { csv } from '@metapraxis/jext-http/csv';

const body = readFileSync(join(__dirname, '..', '__fixtures__', 'data.csv'));

describe('Http.send should return CSV rows from a local server', () => {
    let server: Server;
    let url: string;

    beforeAll(async () => {
        server = createServer((_request, response) => {
            response.writeHead(200, { 'Content-Type': 'text/csv; charset=utf-8' }).end(body);
        });

        await new Promise<void>((resolve) => server.listen(0, '127.0.0.1', resolve));
        url = `http://127.0.0.1:${(server.address() as AddressInfo).port}/report.csv`;
    });

    it('when Content-Type is text/csv', async () => {
        const http = new Bootstrap().init().extend({ use: [csv] });

        const { data } = await http.send<string[][]>(url);

        expect(data).toEqual([
            ['id', 'name', 'comment'],
            ['1', 'Alice', 'likes "quotes", commas'],
            ['2', 'Bob', 'two\r\nlines'],
        ]);
    });

    afterAll(async () => {
        server.closeAllConnections();
        await new Promise((resolve) => server.close(resolve));
    });
});
