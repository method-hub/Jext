import { afterAll, beforeAll, describe, expect, it } from 'vitest';
import { createServer, type Server } from 'node:http';
import type { AddressInfo } from 'node:net';
import { http } from '@metapraxis/jext-http';

describe('http should return an HttpError that names the schema plugin', () => {
    let server: Server;
    let origin: string;

    beforeAll(async () => {
        server = createServer((_request, response) => {
            response.writeHead(200, { 'Content-Type': 'application/json' }).end('{"id":1}');
        });

        await new Promise<void>((resolve) => server.listen(0, '127.0.0.1', resolve));
        origin = `http://127.0.0.1:${(server.address() as AddressInfo).port}`;
    });

    it('when schema is given and the plugin is not installed', async () => {
        // The types reject the option without the plugin: a JavaScript caller can still pass it
        const User = { '~standard': { version: 1, vendor: 'test', validate: (value: unknown) => ({ value }) } };
        const options = { schema: User } as never;

        const { data, error } = await http.send<{ id: number }>(`${origin}/users/1`, {}, options);

        expect(data).toBeNull();
        expect(error?.message).toContain('No plugin adds "schema"');
    });

    afterAll(async () => {
        server.closeAllConnections();
        await new Promise((resolve) => server.close(resolve));
    });
});
