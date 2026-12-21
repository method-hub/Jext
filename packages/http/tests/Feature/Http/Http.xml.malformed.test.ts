import { afterAll, beforeAll, describe, expect, it } from 'vitest';
import { createServer, type Server } from 'node:http';
import type { AddressInfo } from 'node:net';
import { http } from '@metapraxis/jext-http';
import { xml } from '@metapraxis/jext-http/xml';

describe('http should give an HttpError with the status for a malformed XML body', () => {
    let server: Server;
    let url: string;

    beforeAll(async () => {
        server = createServer((_request, response) => {
            response.writeHead(200, { 'Content-Type': 'application/xml' }).end('<user><name>Alice</user>');
        });

        await new Promise<void>((resolve) => server.listen(0, '127.0.0.1', resolve));
        url = `http://127.0.0.1:${(server.address() as AddressInfo).port}/user.xml`;
    });

    it('when a 200 answers with a mismatched closing tag', async () => {
        const api = http.extend({ use: [xml] });

        const { data, error } = await api.get(url);

        expect(data).toBeNull();
        expect(error).toHaveProperty('status', 200);
        expect(error?.cause).toHaveProperty('name', 'SyntaxError');
    });

    afterAll(async () => {
        server.closeAllConnections();
        await new Promise((resolve) => server.close(resolve));
    });
});
