import { afterAll, beforeAll, describe, expect, it } from 'vitest';
import { createServer, type Server } from 'node:http';
import type { AddressInfo } from 'node:net';
import { http } from '@metapraxis/jext-http';
import { decoder } from '@metapraxis/jext-http/decoder';

describe('http should ask a decoder of the application before the built-in ones when its rank is lower', () => {
    let server: Server;
    let origin: string;

    beforeAll(async () => {
        server = createServer((_request, response) => {
            response.writeHead(200, { 'Content-Type': 'application/json' });
            response.end('{"id":12345678901234567890}');
        });

        await new Promise<void>((resolve) => server.listen(0, '127.0.0.1', resolve));
        origin = `http://127.0.0.1:${(server.address() as AddressInfo).port}`;
    });

    it('when the rank is lower than the rank of JSON', async () => {
        // Large ids stay exact as strings: JSON.parse would round them
        const exact = decoder({
            name: 'exact',
            rank: 5,
            accepts: ({ contentType }) => contentType.startsWith('application/json'),
            read: async (response): Promise<unknown> =>
                JSON.parse((await response.text()).replace(/:(?<id>\d{16,})/g, ':"$<id>"')) as unknown,
        });
        const client = http.extend({ use: [exact] });

        const { data } = await client.get<{ id: string }>(`${origin}/user`);

        expect(data).toEqual({ id: '12345678901234567890' });
    });

    afterAll(async () => {
        server.closeAllConnections();
        await new Promise((resolve) => server.close(resolve));
    });
});
