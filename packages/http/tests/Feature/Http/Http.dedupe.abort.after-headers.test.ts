import { afterAll, beforeAll, describe, expect, it } from 'vitest';
import { createServer, type Server } from 'node:http';
import type { AddressInfo } from 'node:net';
import { http } from '@metapraxis/jext-http';
import { dedupe } from '@metapraxis/jext-http/dedupe';
import { hooks } from '@metapraxis/jext-http/hooks';

describe('http should fail a shared request whose caller aborts', () => {
    let server: Server;
    let origin: string;

    beforeAll(async () => {
        // The headers and the start of the body come at once, the end of the body later
        server = createServer((_request, response) => {
            response.writeHead(200, { 'Content-Type': 'application/json' });
            response.write('{"x":');
            setTimeout(() => response.end('1}'), 50);
        });

        await new Promise<void>((resolve) => server.listen(0, '127.0.0.1', resolve));
        origin = `http://127.0.0.1:${(server.address() as AddressInfo).port}`;
    });

    it('when the caller aborts after the headers, while the body is still coming', async () => {
        const controller = new AbortController();
        const abortAfterHeaders = (response: Response): Response => {
            controller.abort();

            return response;
        };
        const client = http.extend({
            use: [dedupe, hooks],
            dedupe: true,
            hooks: { afterResponse: [abortAfterHeaders] },
        });
        const request = client.get<{ x: number }>(`${origin}/slow`).signal(controller.signal);

        const { data, error } = await request;

        expect(data).toBeNull();
        expect(error?.cause).toHaveProperty('name', 'AbortError');
    });

    afterAll(async () => {
        server.closeAllConnections();
        await new Promise((resolve) => server.close(resolve));
    });
});
