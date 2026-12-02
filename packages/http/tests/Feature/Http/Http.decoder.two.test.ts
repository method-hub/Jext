import { afterAll, beforeAll, describe, expect, it } from 'vitest';
import { createServer, type Server } from 'node:http';
import type { AddressInfo } from 'node:net';
import { http } from '@metapraxis/jext-http';
import { decoder } from '@metapraxis/jext-http/decoder';

describe('http should keep every decoder of the application in the chain', () => {
    let server: Server;
    let origin: string;

    beforeAll(async () => {
        server = createServer((request, response) => {
            const properties = request.url === '/user.properties';

            response.writeHead(200, { 'Content-Type': properties ? 'text/x-java-properties' : 'text/x-lines' });
            response.end(properties ? 'name=Alice' : 'one\ntwo');
        });

        await new Promise<void>((resolve) => server.listen(0, '127.0.0.1', resolve));
        origin = `http://127.0.0.1:${(server.address() as AddressInfo).port}`;
    });

    it('when two decoders are installed on one client', async () => {
        const properties = decoder({
            name: 'properties',
            accepts: ({ contentType }) => contentType.startsWith('text/x-java-properties'),
            read: async (response): Promise<Record<string, string>> => {
                const [name = '', value = ''] = (await response.text()).split('=', 2);

                return { [name]: value };
            },
        });
        const lines = decoder({
            name: 'lines',
            accepts: ({ contentType }) => contentType.startsWith('text/x-lines'),
            read: async (response): Promise<string[]> => (await response.text()).split('\n'),
        });
        const client = http.extend({ use: [properties, lines] });

        const results = await Promise.all([client.get(`${origin}/user.properties`), client.get(`${origin}/list`)]);

        expect(results.map(({ data }) => data)).toEqual([{ name: 'Alice' }, ['one', 'two']]);
    });

    afterAll(async () => {
        server.closeAllConnections();
        await new Promise((resolve) => server.close(resolve));
    });
});
