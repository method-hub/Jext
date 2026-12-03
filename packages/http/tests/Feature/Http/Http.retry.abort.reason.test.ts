import { afterAll, beforeAll, describe, expect, it } from 'vitest';
import { createServer, type Server } from 'node:http';
import type { AddressInfo } from 'node:net';
import { http } from '@metapraxis/jext-http';
import { retry } from '@metapraxis/jext-http/retry';

describe('http should not repeat a request the caller aborted', () => {
    let server: Server;
    let origin: string;
    let requests = 0;

    beforeAll(async () => {
        // Never answers: the caller aborts while the request waits for its headers
        server = createServer(() => {
            requests += 1;
        });

        await new Promise<void>((resolve) => server.listen(0, '127.0.0.1', resolve));
        origin = `http://127.0.0.1:${(server.address() as AddressInfo).port}`;
    });

    it('when the reason of the abort is a string, not an Error', async () => {
        const client = http.extend({ use: [retry] });
        const controller = new AbortController();
        const request = client.get(`${origin}/slow`).retry({ limit: 2, delay: 0 }).signal(controller.signal);

        setTimeout(() => controller.abort('user-cancel'), 50);

        const { error } = await request;

        expect(error?.status).toBe(0);
        expect(error?.cause).toBe('user-cancel');
        expect(requests).toBe(1);
    });

    afterAll(async () => {
        server.closeAllConnections();
        await new Promise((resolve) => server.close(resolve));
    });
});
