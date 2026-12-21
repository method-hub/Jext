import { afterAll, beforeAll, describe, expect, it } from 'vitest';
import { createServer, type Server } from 'node:http';
import type { AddressInfo } from 'node:net';
import { http } from '@metapraxis/jext-http';

describe('http should read the body as UTF-8', () => {
    let server: Server;
    let origin: string;

    beforeAll(async () => {
        // windows-1251 keeps the Cyrillic letters А–я at 0xC0–0xFF, Latin letters and digits as in ASCII
        const bytes = [...'Привет'].map((char) => (char >= 'А' ? char.charCodeAt(0) - 0x350 : char.charCodeAt(0)));
        const payload = Buffer.from(bytes);

        server = createServer((_request, response) => {
            response.writeHead(200, { 'Content-Type': 'text/plain; charset=windows-1251' });
            response.end(payload);
        });

        await new Promise<void>((resolve) => server.listen(0, '127.0.0.1', resolve));
        origin = `http://127.0.0.1:${(server.address() as AddressInfo).port}`;
    });

    it('when the charset plugin is not installed', async () => {
        const client = http;

        const { data } = await client.get<string>(`${origin}/legacy.txt`);

        expect(data).toEqual('\uFFFD'.repeat(6));
    });

    afterAll(async () => {
        server.closeAllConnections();
        await new Promise((resolve) => server.close(resolve));
    });
});
