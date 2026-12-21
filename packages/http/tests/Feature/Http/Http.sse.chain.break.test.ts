import { afterAll, beforeAll, describe, expect, it } from 'vitest';
import { createServer, type Server } from 'node:http';
import type { AddressInfo } from 'node:net';
import { http } from '@metapraxis/jext-http';
import { sse } from '@metapraxis/jext-http/sse';
import type { ServerEvent } from '@Http/Contract/ServerEvent';

describe('http should close the connection of an event stream read through get()', () => {
    let server: Server;
    let origin: string;
    let closed: Promise<boolean>;

    beforeAll(async () => {
        closed = new Promise<boolean>((resolve) => {
            server = createServer((request, response) => {
                response.writeHead(200, { 'Content-Type': 'text/event-stream' });
                response.write('data: a\n\n');
                // The stream stays open until the client closes it
                request.socket.on('close', () => resolve(true));
                setTimeout(() => resolve(false), 1000);
            });
        });

        await new Promise<void>((resolve) => server.listen(0, '127.0.0.1', resolve));
        origin = `http://127.0.0.1:${(server.address() as AddressInfo).port}`;
    });

    it('when the loop stops after the first event', async () => {
        const client = http.extend({ use: [sse] });
        const { data } = await client.get<AsyncIterable<ServerEvent>>(`${origin}/events`);
        const events = (data as AsyncIterable<ServerEvent>)[Symbol.asyncIterator]();

        await events.next();
        await events.return?.();

        expect(await closed).toBe(true);
    });

    afterAll(async () => {
        server.closeAllConnections();
        await new Promise((resolve) => server.close(resolve));
    });
});
