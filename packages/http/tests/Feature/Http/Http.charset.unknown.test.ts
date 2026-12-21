import { afterAll, beforeAll, describe, expect, it } from 'vitest';
import { createServer, type Server } from 'node:http';
import type { AddressInfo } from 'node:net';
import { http } from '@metapraxis/jext-http';
import { charset } from '@metapraxis/jext-http/charset';

describe('http should fail with an HttpError', () => {
    let server: Server;
    let origin: string;

    beforeAll(async () => {
        // windows-1251 keeps the Cyrillic letters А–я at 0xC0–0xFF, Latin letters and digits as in ASCII
        const bytes = [...'text'].map((char) => (char >= 'А' ? char.charCodeAt(0) - 0x350 : char.charCodeAt(0)));
        const payload = Buffer.from(bytes);

        server = createServer((_request, response) => {
            response.writeHead(200, { 'Content-Type': 'text/plain; charset=x-no-such-charset' });
            response.end(payload);
        });

        await new Promise<void>((resolve) => server.listen(0, '127.0.0.1', resolve));
        origin = `http://127.0.0.1:${(server.address() as AddressInfo).port}`;
    });

    it('when the charset is unknown to TextDecoder', async () => {
        const client = http.extend({ use: [charset] });

        const { data, error } = await client.get<string>(`${origin}/legacy.txt`);

        expect(data).toBeNull();
        expect(error?.message).toEqual('The response body could not be decoded');
        expect(error?.cause).toHaveProperty('name', 'RangeError');
    });

    afterAll(async () => {
        server.closeAllConnections();
        await new Promise((resolve) => server.close(resolve));
    });
});
