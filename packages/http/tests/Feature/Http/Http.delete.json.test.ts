import { afterAll, beforeAll, describe, expect, it } from 'vitest';
import { createServer, type Server } from 'node:http';
import type { AddressInfo } from 'node:net';
import { http } from '@metapraxis/jext-http';

describe('http should send a JSON body with DELETE', () => {
    let server: Server;
    let origin: string;
    let received: { method?: string; type?: string; body?: string } = {};

    beforeAll(async () => {
        server = createServer((request, response) => {
            let body = '';

            request.setEncoding('utf8').on('data', (chunk: string) => (body += chunk));
            request.on('end', () => {
                received = { method: request.method, type: request.headers['content-type'], body };
                response.writeHead(204).end();
            });
        });

        await new Promise<void>((resolve) => server.listen(0, '127.0.0.1', resolve));
        origin = `http://127.0.0.1:${(server.address() as AddressInfo).port}`;
    });

    it('when the body is passed as an option', async () => {
        const request = http.delete(`${origin}/account`, { body: { password: 'secret' } });

        const { error } = await request;

        expect(error).toBeNull();
        expect(received).toEqual({ method: 'DELETE', type: 'application/json', body: '{"password":"secret"}' });
    });

    afterAll(async () => {
        server.closeAllConnections();
        await new Promise((resolve) => server.close(resolve));
    });
});
