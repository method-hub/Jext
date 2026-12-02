import { afterAll, beforeAll, describe, expect, it } from 'vitest';
import { readFileSync } from 'node:fs';
import { createServer, type Server } from 'node:http';
import type { AddressInfo } from 'node:net';
import { join } from 'node:path';
import Bootstrap from '@Http/Bootstrap';
import { form } from '@metapraxis/jext-http/form';

const body = readFileSync(join(__dirname, '..', '__fixtures__', 'form.urlencoded'));

describe('Http.send should return URLSearchParams from a local server', () => {
    let server: Server;
    let url: string;

    beforeAll(async () => {
        server = createServer((_request, response) => {
            response.writeHead(200, { 'Content-Type': 'application/x-www-form-urlencoded' }).end(body);
        });

        await new Promise<void>((resolve) => server.listen(0, '127.0.0.1', resolve));
        url = `http://127.0.0.1:${(server.address() as AddressInfo).port}/form`;
    });

    it('when Content-Type is application/x-www-form-urlencoded', async () => {
        const http = new Bootstrap().init().extend({ use: [form] });

        const { data } = await http.send<URLSearchParams>(url);

        expect(data?.get('name')).toBe('Alice Smith');
        expect(data?.get('city')).toBe('São Paulo');
        expect(data?.getAll('tag')).toEqual(['a', 'b']);
    });

    afterAll(async () => {
        server.closeAllConnections();
        await new Promise((resolve) => server.close(resolve));
    });
});
