import { afterAll, beforeAll, describe, expect, it } from 'vitest';
import { createServer, type Server } from 'node:http';
import type { AddressInfo } from 'node:net';
import { http } from '@metapraxis/jext-http';
import { binary } from '@metapraxis/jext-http/binary';
import { charset } from '@metapraxis/jext-http/charset';

describe('http should keep the bytes of an attachment', () => {
    let server: Server;
    let origin: string;

    beforeAll(async () => {
        // windows-1251 keeps the Cyrillic letters А–я at 0xC0–0xFF, Latin letters and digits as in ASCII
        const bytes = [...'Привет'].map((char) => (char >= 'А' ? char.charCodeAt(0) - 0x350 : char.charCodeAt(0)));
        const payload = Buffer.from(bytes);

        server = createServer((_request, response) => {
            response.writeHead(200, {
                'Content-Type': 'text/plain; charset=windows-1251',
                'Content-Disposition': 'attachment; filename="report.txt"',
            });
            response.end(payload);
        });

        await new Promise<void>((resolve) => server.listen(0, '127.0.0.1', resolve));
        origin = `http://127.0.0.1:${(server.address() as AddressInfo).port}`;
    });

    it('when the attachment declares windows-1251', async () => {
        const client = http.extend({ use: [charset, binary] });

        const { data } = await client.get<Blob>(`${origin}/report.txt`);

        expect([...new Uint8Array(await (data as Blob).arrayBuffer())]).toEqual([0xcf, 0xf0, 0xe8, 0xe2, 0xe5, 0xf2]);
    });

    afterAll(async () => {
        server.closeAllConnections();
        await new Promise((resolve) => server.close(resolve));
    });
});
