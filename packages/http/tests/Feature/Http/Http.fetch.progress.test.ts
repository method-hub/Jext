import { afterAll, beforeAll, describe, expect, it } from 'vitest';
import { createServer, type Server } from 'node:http';
import type { AddressInfo } from 'node:net';
import { http } from '@metapraxis/jext-http';
import { progress } from '@metapraxis/jext-http/progress';

describe('http should send a request with a download listener through the fetch of the client', () => {
    let server: Server;
    let origin: string;
    const received: string[] = [];

    beforeAll(async () => {
        server = createServer((request, response) => {
            received.push(String(request.headers['x-trace']));
            response.writeHead(200, { 'Content-Type': 'text/plain' });
            response.end('ok');
        });

        await new Promise<void>((resolve) => server.listen(0, '127.0.0.1', resolve));
        origin = `http://127.0.0.1:${(server.address() as AddressInfo).port}`;
    });

    it('when the client has its own fetch and the progress plugin', async () => {
        const traced = (url: string | Request, init: RequestInit): Promise<Response> => {
            const headers = new Headers(init.headers);

            headers.set('X-Trace', 'abc');

            return fetch(url, { ...init, headers });
        };
        const client = http.extend({ use: [progress], fetch: traced });
        const request = client.get<string>(`${origin}/ping`).onDownloadProgress(() => null);

        const { data } = await request;

        expect(data).toBe('ok');
        expect(received).toEqual(['abc']);
    });

    afterAll(async () => {
        server.closeAllConnections();
        await new Promise((resolve) => server.close(resolve));
    });
});
