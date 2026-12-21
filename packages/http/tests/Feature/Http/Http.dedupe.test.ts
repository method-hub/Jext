import { afterAll, beforeAll, describe, expect, it } from 'vitest';
import { createServer, type Server } from 'node:http';
import type { AddressInfo } from 'node:net';
import { http, type StandardSchema } from '@metapraxis/jext-http';
import { dedupe } from '@metapraxis/jext-http/dedupe';
import { schema } from '@metapraxis/jext-http/schema';

describe('http should give each shared request its own copy of the body', () => {
    let server: Server;
    let origin: string;
    let requests = 0;

    beforeAll(async () => {
        server = createServer((_request, response) => {
            requests += 1;
            setTimeout(() => response.writeHead(200, { 'Content-Type': 'application/json' }).end('{"id":1}'), 20);
        });

        await new Promise<void>((resolve) => server.listen(0, '127.0.0.1', resolve));
        origin = `http://127.0.0.1:${(server.address() as AddressInfo).port}`;
    });

    it('when one caller decodes as text and another validates with a schema', async () => {
        const client = http.extend({ use: [dedupe, schema], dedupe: true });
        const User: StandardSchema<unknown, { id: number }> = {
            '~standard': { version: 1, vendor: 'test', validate: (value) => ({ value: value as { id: number } }) },
        };

        const [text, user] = await Promise.all([
            client.get(`${origin}/users/1`).as('text'),
            client.get(`${origin}/users/1`).schema(User),
        ]);

        expect(text).toEqual({ data: '{"id":1}', error: null, response: expect.any(Response) as Response });
        expect(user).toEqual({ data: { id: 1 }, error: null, response: expect.any(Response) as Response });
        expect(requests).toBe(1);
    });

    afterAll(async () => {
        server.closeAllConnections();
        await new Promise((resolve) => server.close(resolve));
    });
});
