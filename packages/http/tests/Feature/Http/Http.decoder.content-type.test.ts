import { afterAll, beforeAll, describe, expect, it } from 'vitest';
import { createServer, type Server } from 'node:http';
import type { AddressInfo } from 'node:net';
import { http } from '@metapraxis/jext-http';
import { decoder } from '@metapraxis/jext-http/decoder';

describe('http should return a format of the application decoded by its decoder', () => {
    let server: Server;
    let origin: string;

    beforeAll(async () => {
        server = createServer((_request, response) => {
            response.writeHead(200, { 'Content-Type': 'text/x-java-properties' });
            response.end('name=Alice\nrole=admin');
        });

        await new Promise<void>((resolve) => server.listen(0, '127.0.0.1', resolve));
        origin = `http://127.0.0.1:${(server.address() as AddressInfo).port}`;
    });

    it('when Content-Type is the one the decoder accepts', async () => {
        const properties = decoder({
            name: 'properties',
            accepts: ({ contentType }) => contentType.startsWith('text/x-java-properties'),
            read: async (response): Promise<Record<string, string>> => {
                const lines = (await response.text()).split('\n').filter((line) => line.includes('='));

                const pairs = lines.map((line): [string, string] => [
                    line.slice(0, line.indexOf('=')),
                    line.slice(line.indexOf('=') + 1),
                ]);

                return Object.fromEntries(pairs);
            },
        });
        const client = http.extend({ use: [properties] });

        const { data } = await client.get<Record<string, string>>(`${origin}/user.properties`);

        expect(data).toEqual({ name: 'Alice', role: 'admin' });
    });

    afterAll(async () => {
        server.closeAllConnections();
        await new Promise((resolve) => server.close(resolve));
    });
});
