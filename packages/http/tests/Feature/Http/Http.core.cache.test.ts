import { afterAll, beforeAll, describe, expect, it } from 'vitest';
import { createServer, type Server } from 'node:http';
import type { AddressInfo } from 'node:net';
import { http } from '@metapraxis/jext-http';
import { dedupe } from '@metapraxis/jext-http/dedupe';

describe('http should return an HttpError that names the cache plugin', () => {
    let server: Server;
    let origin: string;
    let requests = 0;

    beforeAll(async () => {
        server = createServer((_request, response) => {
            requests += 1;
            response.writeHead(200, { 'Content-Type': 'application/json' }).end('{"id":1}');
        });

        await new Promise<void>((resolve) => server.listen(0, '127.0.0.1', resolve));
        origin = `http://127.0.0.1:${(server.address() as AddressInfo).port}`;
    });

    it.each([
        ['no plugin is installed', http],
        ['only the dedupe plugin is installed', http.extend({ use: [dedupe] })],
    ])('when cache is given and %s', async (_name, client) => {
        // The types reject the option without the plugin: a JavaScript caller can still pass it
        const options = { cache: { ttl: 60_000 } } as never;

        const { data, error } = await client.send<{ id: number }>(`${origin}/users/1`, {}, options);

        expect(data).toBeNull();
        expect(error?.message).toContain('No plugin adds "cache"');
        expect(requests).toBe(0);
    });

    afterAll(async () => {
        server.closeAllConnections();
        await new Promise((resolve) => server.close(resolve));
    });
});
