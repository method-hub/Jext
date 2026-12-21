import { afterAll, beforeAll, describe, expect, it } from 'vitest';
import { createServer, type Server } from 'node:http';
import type { AddressInfo } from 'node:net';
import { http } from '@metapraxis/jext-http';
import { cache } from '@metapraxis/jext-http/cache';

describe('http should not store a response that a change made old while it was coming', () => {
    let server: Server;
    let origin: string;
    let name = 'old';
    let gets = 0;
    let answerFirstGet: () => void = () => {};
    const firstGetArrived = new Promise<void>((resolve) => {
        answerFirstGet = resolve;
    });
    let sendFirstGet: () => void = () => {};

    beforeAll(async () => {
        server = createServer((request, response) => {
            const body = `{"name":"${name}"}`;
            const send = (): void => {
                response.writeHead(200, { 'Content-Type': 'application/json' }).end(body);
            };

            if (request.method === 'POST') {
                name = 'new';
                send();

                return;
            }

            gets += 1;

            if (gets > 1) {
                send();

                return;
            }

            // The first GET reads the old name before the change and is answered after it
            sendFirstGet = send;
            answerFirstGet();
        });

        await new Promise<void>((resolve) => server.listen(0, '127.0.0.1', resolve));
        origin = `http://127.0.0.1:${(server.address() as AddressInfo).port}`;
    });

    it('when a GET sent before a POST is answered after it', async () => {
        const client = http.extend({ use: [cache], cache: { ttl: 60_000 } });
        // A request is lazy: Promise.resolve() sends it now
        const slow = Promise.resolve(client.get(`${origin}/users`));

        await firstGetArrived;
        await client.post(`${origin}/users`);
        sendFirstGet();
        await slow;

        const { data } = await client.get<{ name: string }>(`${origin}/users`);

        expect(data).toEqual({ name: 'new' });
    });

    afterAll(async () => {
        server.closeAllConnections();
        await new Promise((resolve) => server.close(resolve));
    });
});
