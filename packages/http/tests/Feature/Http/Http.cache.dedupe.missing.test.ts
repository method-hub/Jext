import { afterAll, beforeAll, describe, expect, it } from 'vitest';
import { createServer, type Server } from 'node:http';
import type { AddressInfo } from 'node:net';
import { http } from '@metapraxis/jext-http';
import { cache } from '@metapraxis/jext-http/cache';

describe('http should return an HttpError that names the dedupe plugin', () => {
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

    it('when dedupe is given and only the cache plugin is installed', async () => {
        // The types reject the option without the plugin: a JavaScript caller can still pass it
        const options = { dedupe: true } as never;
        const client = http.extend({ use: [cache] });

        const { data, error } = await client.send<{ id: number }>(`${origin}/users/1`, {}, options);

        expect(data).toBeNull();
        expect(error?.message).toContain('No plugin adds "dedupe"');
        expect(requests).toBe(0);
    });

    afterAll(async () => {
        server.closeAllConnections();
        await new Promise((resolve) => server.close(resolve));
    });
});
