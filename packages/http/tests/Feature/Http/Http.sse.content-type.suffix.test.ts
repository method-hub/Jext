import { afterAll, beforeAll, describe, expect, it } from 'vitest';
import { createServer, type Server } from 'node:http';
import type { AddressInfo } from 'node:net';
import { http } from '@metapraxis/jext-http';
import { sse } from '@metapraxis/jext-http/sse';

describe('http.sse should throw an HttpError', () => {
    let server: Server;
    let origin: string;

    beforeAll(async () => {
        server = createServer((_request, response) => {
            response.writeHead(200, { 'Content-Type': 'text/event-streaming' });
            response.end('data: a\n\n');
        });

        await new Promise<void>((resolve) => server.listen(0, '127.0.0.1', resolve));
        origin = `http://127.0.0.1:${(server.address() as AddressInfo).port}`;
    });

    it('when the Content-Type only starts with text/event-stream', async () => {
        const client = http.extend({ use: [sse] });
        const read = async (): Promise<void> => {
            for await (const event of client.sse(`${origin}/events`)) {
                void event;
            }
        };

        const reading = read();

        await expect(reading).rejects.toThrow('The response is not an event stream');
    });

    afterAll(async () => {
        server.closeAllConnections();
        await new Promise((resolve) => server.close(resolve));
    });
});
