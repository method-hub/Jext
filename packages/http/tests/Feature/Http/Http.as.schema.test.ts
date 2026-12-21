import { afterAll, beforeAll, describe, expect, it } from 'vitest';
import { createServer, type Server } from 'node:http';
import type { AddressInfo } from 'node:net';
import { http } from '@metapraxis/jext-http';
import { csv } from '@metapraxis/jext-http/csv';
import { schema } from '@metapraxis/jext-http/schema';
import type { StandardSchema } from '@Http/Contract/StandardSchema';

const Ids: StandardSchema<unknown, number[]> = {
    '~standard': {
        version: 1,
        vendor: 'test',
        validate: (value) => ({ value: (value as string[][]).slice(1).map(([id]) => Number(id)) }),
    },
};

describe('http should validate the data decoded in the chosen format', () => {
    let server: Server;
    let origin: string;

    beforeAll(async () => {
        const reply = new Response('id\n1\n2', { headers: { 'Content-Type': 'text/plain' } });
        const payload = Buffer.from(await reply.arrayBuffer());

        server = createServer((_request, response) => {
            response.writeHead(reply.status, Object.fromEntries(reply.headers));
            response.end(payload);
        });

        await new Promise<void>((resolve) => server.listen(0, '127.0.0.1', resolve));
        origin = `http://127.0.0.1:${(server.address() as AddressInfo).port}`;
    });

    it('when as and schema are chained', async () => {
        const client = http.extend({ use: [csv, schema] });

        const request = client.get<unknown>(`${origin}/ids`).as('csv').schema(Ids);

        const { data } = await request;

        expect(data).toEqual([1, 2]);
    });

    afterAll(async () => {
        server.closeAllConnections();
        await new Promise((resolve) => server.close(resolve));
    });
});
