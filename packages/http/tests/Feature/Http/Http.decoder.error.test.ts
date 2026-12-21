import { afterAll, beforeAll, describe, expect, it } from 'vitest';
import { createServer, type Server } from 'node:http';
import type { AddressInfo } from 'node:net';
import { http } from '@metapraxis/jext-http';
import { decoder } from '@metapraxis/jext-http/decoder';

describe('http should return an HttpError that names the decoder', () => {
    let server: Server;
    let origin: string;

    beforeAll(async () => {
        server = createServer((_request, response) => {
            response.writeHead(200, { 'Content-Type': 'text/x-java-properties' });
            response.end('name');
        });

        await new Promise<void>((resolve) => server.listen(0, '127.0.0.1', resolve));
        origin = `http://127.0.0.1:${(server.address() as AddressInfo).port}`;
    });

    it('when read() throws', async () => {
        const properties = decoder({
            name: 'properties',
            accepts: ({ contentType }) => contentType.startsWith('text/x-java-properties'),
            read: async (response): Promise<Record<string, string>> => {
                const text = await response.text();

                throw new SyntaxError(`No "=" in ${text}`);
            },
        });
        const client = http.extend({ use: [properties] });

        const { data, error } = await client.get<Record<string, string>>(`${origin}/user.properties`);

        expect(data).toBeNull();
        expect(error).toMatchObject({
            message: 'The properties decoder could not decode the response body',
            status: 200,
            cause: { name: 'SyntaxError', message: 'No "=" in name' },
        });
    });

    afterAll(async () => {
        server.closeAllConnections();
        await new Promise((resolve) => server.close(resolve));
    });
});
