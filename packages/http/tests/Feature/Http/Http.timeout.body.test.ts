import { afterAll, beforeAll, describe, expect, it } from 'vitest';
import { createServer, type Server } from 'node:http';
import type { AddressInfo } from 'node:net';
import { http } from '@metapraxis/jext-http';

describe('http should say that the request timed out, keeping the status and the response', () => {
    let server: Server;
    let origin: string;

    beforeAll(async () => {
        server = createServer((_request, response) => {
            response.writeHead(200, { 'Content-Type': 'application/json' });
            // The headers and half of the body come at once, the rest after the timeout
            response.write('{"items":[1,');
            setTimeout(() => response.end('2]}'), 500);
        });

        await new Promise<void>((resolve) => server.listen(0, '127.0.0.1', resolve));
        origin = `http://127.0.0.1:${(server.address() as AddressInfo).port}`;
    });

    it('when the timeout ends the attempt while the body is read', async () => {
        const request = http.get<{ items: number[] }>(`${origin}/slow`).timeout(100);

        const { error } = await request;

        expect(error?.message).toBe('The request timed out after 100 ms');
        expect(error?.status).toBe(200);
        expect(error?.response).not.toBeNull();
        expect(error?.cause).toHaveProperty('name', 'TimeoutError');
    });

    afterAll(async () => {
        server.closeAllConnections();
        await new Promise((resolve) => server.close(resolve));
    });
});
