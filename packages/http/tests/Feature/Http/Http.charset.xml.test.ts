import { afterAll, beforeAll, describe, expect, it } from 'vitest';
import { createServer, type Server } from 'node:http';
import type { AddressInfo } from 'node:net';
import { http } from '@metapraxis/jext-http';
import { charset } from '@metapraxis/jext-http/charset';
import { xml } from '@metapraxis/jext-http/xml';

describe('http should decode XML in the charset the server declares', () => {
    let server: Server;
    let origin: string;

    beforeAll(async () => {
        // windows-1251 keeps the Cyrillic letters А–я at 0xC0–0xFF, Latin letters and digits as in ASCII
        const bytes = [...'<city><name>Москва</name></city>'].map((char) =>
            char >= 'А' ? char.charCodeAt(0) - 0x350 : char.charCodeAt(0)
        );
        const payload = Buffer.from(bytes);

        server = createServer((_request, response) => {
            response.writeHead(200, { 'Content-Type': 'application/xml; charset=windows-1251' });
            response.end(payload);
        });

        await new Promise<void>((resolve) => server.listen(0, '127.0.0.1', resolve));
        origin = `http://127.0.0.1:${(server.address() as AddressInfo).port}`;
    });

    it('when the xml plugin is installed too', async () => {
        const client = http.extend({ use: [charset, xml] });

        const { data } = await client.get<{ city: { name: string } }>(`${origin}/city.xml`);

        expect(data).toEqual({ city: { name: 'Москва' } });
    });

    afterAll(async () => {
        server.closeAllConnections();
        await new Promise((resolve) => server.close(resolve));
    });
});
