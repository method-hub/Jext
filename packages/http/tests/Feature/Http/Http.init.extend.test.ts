import { afterAll, beforeAll, describe, expect, it } from 'vitest';
import { createServer, type Server } from 'node:http';
import type { AddressInfo } from 'node:net';
import { http } from '@metapraxis/jext-http';

describe('http should merge the options of fetch of a client into the one it extends', () => {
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

    it('when the child client adds a field', async () => {
        const watched = (url: string | Request, init: RequestInit): Promise<Response> => {
            seen.push(init);

            return fetch(url, init);
        };
        const parent = http.extend({ fetch: watched, init: { credentials: 'include' } });
        const child = parent.extend({ init: { referrerPolicy: 'no-referrer' } });

        await child.get<string>(`${origin}/me`);

        expect([seen[0]?.credentials, seen[0]?.referrerPolicy]).toEqual(['include', 'no-referrer']);
    });

    afterAll(async () => {
        server.closeAllConnections();
        await new Promise((resolve) => server.close(resolve));
    });
});
