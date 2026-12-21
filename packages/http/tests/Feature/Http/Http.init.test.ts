import { afterAll, beforeAll, describe, expect, it } from 'vitest';
import { createServer, type Server } from 'node:http';
import type { AddressInfo } from 'node:net';
import { http } from '@metapraxis/jext-http';

describe('http should pass the options of fetch of the client and of the request', () => {
    let server: Server;
    let origin: string;
    const seen: RequestInit[] = [];

    beforeAll(async () => {
        server = createServer((_request, response) => {
            response.writeHead(200, { 'Content-Type': 'text/plain' });
            response.end('ok');
        });

        await new Promise<void>((resolve) => server.listen(0, '127.0.0.1', resolve));
        origin = `http://127.0.0.1:${(server.address() as AddressInfo).port}`;
    });

    it('when the request replaces one field of the client', async () => {
        const watched = (url: string | Request, init: RequestInit): Promise<Response> => {
            seen.push(init);

            return fetch(url, init);
        };
        const client = http.extend({ fetch: watched, init: { credentials: 'include', redirect: 'error' } });

        await client.get<string>(`${origin}/me`).init({ redirect: 'follow' });

        expect([seen[0]?.credentials, seen[0]?.redirect]).toEqual(['include', 'follow']);
    });

    afterAll(async () => {
        server.closeAllConnections();
        await new Promise((resolve) => server.close(resolve));
    });
});
