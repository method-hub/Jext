import { afterAll, beforeAll, describe, expect, it } from 'vitest';
import { createServer, type Server } from 'node:http';
import type { AddressInfo } from 'node:net';
import { http } from '@metapraxis/jext-http';
import { schema } from '@metapraxis/jext-http/schema';
import ValidationError from '@Http/Error/ValidationError';
import type { StandardSchema } from '@Http/Contract/StandardSchema';

const User: StandardSchema<unknown, { id: number; name: string }> = {
    '~standard': {
        version: 1,
        vendor: 'test',
        validate: (value) => {
            const user = value as { id?: unknown; name?: unknown };

            return typeof user.id === 'number' && typeof user.name === 'string'
                ? { value: { id: user.id, name: user.name } }
                : { issues: [{ message: 'Expected { id: number, name: string }' }] };
        },
    },
};

describe('http should return a ValidationError', () => {
    let server: Server;
    let origin: string;

    beforeAll(async () => {
        const reply = new Response('{"id":"1"}', { headers: { 'Content-Type': 'application/json' } });
        const payload = Buffer.from(await reply.arrayBuffer());

        server = createServer((_request, response) => {
            response.writeHead(reply.status, Object.fromEntries(reply.headers));
            response.end(payload);
        });

        await new Promise<void>((resolve) => server.listen(0, '127.0.0.1', resolve));
        origin = `http://127.0.0.1:${(server.address() as AddressInfo).port}`;
    });

    it('when the JSON does not match the schema', async () => {
        const request = http
            .extend({ use: [schema] })
            .get<unknown>(`${origin}/users/1`)
            .schema(User);

        const { data, error } = await request;

        expect(data).toBeNull();
        expect(error).toBeInstanceOf(ValidationError);
        expect(error).toHaveProperty('value', { id: '1' });
    });

    afterAll(async () => {
        server.closeAllConnections();
        await new Promise((resolve) => server.close(resolve));
    });
});
