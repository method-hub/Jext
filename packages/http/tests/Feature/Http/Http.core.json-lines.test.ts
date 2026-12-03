import { afterAll, beforeAll, describe, expect, it } from 'vitest';
import { createServer, type Server } from 'node:http';
import type { AddressInfo } from 'node:net';
import { http } from '@metapraxis/jext-http';

describe('http should give JSON Lines as text, not a decoding error', () => {
    let server: Server;
    let origin: string;

    beforeAll(async () => {
        server = createServer((request, response) => {
            response.writeHead(200, {
                'Content-Type': new URL(request.url ?? '/', 'http://localhost').searchParams.get('type') ?? '',
            });
            response.end('1\n2\n');
        });

        await new Promise<void>((resolve) => server.listen(0, '127.0.0.1', resolve));
        origin = `http://127.0.0.1:${(server.address() as AddressInfo).port}`;
    });

    it.each(['application/jsonlines', 'application/jsonl'])(
        'when Content-Type is %s and no plugin reads it',
        async (type) => {
            const client = http;

            const { data, error } = await client.get<string>(`${origin}/lines`).query({ type });

            expect(error).toBeNull();
            expect(data).toEqual('1\n2\n');
        }
    );

    afterAll(async () => {
        server.closeAllConnections();
        await new Promise((resolve) => server.close(resolve));
    });
});
