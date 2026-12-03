import { afterAll, beforeAll, describe, expect, it } from 'vitest';
import { createServer, type Server } from 'node:http';
import type { AddressInfo } from 'node:net';
import { http, ValidationError } from '@metapraxis/jext-http';
import { decoder } from '@metapraxis/jext-http/decoder';
import { schema } from '@metapraxis/jext-http/schema';

describe('http should check the data of a decoder with the schema', () => {
    let server: Server;
    let origin: string;

    beforeAll(async () => {
        server = createServer((_request, response) => {
            response.writeHead(200, { 'Content-Type': 'text/x-java-properties' });
            response.end('name=Alice');
        });

        await new Promise<void>((resolve) => server.listen(0, '127.0.0.1', resolve));
        origin = `http://127.0.0.1:${(server.address() as AddressInfo).port}`;
    });

    it('when the decoded data does not match the schema', async () => {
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
        const Role = {
            '~standard': {
                version: 1 as const,
                vendor: 'test',
                validate: (value: unknown) =>
                    typeof value === 'object' && value !== null && 'role' in value
                        ? { value }
                        : { issues: [{ message: 'role is required' }] },
            },
        };
        const request = http
            .extend({ use: [properties, schema] })
            .get(`${origin}/user.properties`)
            .schema(Role);

        const { error } = await request;

        expect(error).toBeInstanceOf(ValidationError);
        expect(error?.message).toBe('role is required');
    });

    afterAll(async () => {
        server.closeAllConnections();
        await new Promise((resolve) => server.close(resolve));
    });
});
