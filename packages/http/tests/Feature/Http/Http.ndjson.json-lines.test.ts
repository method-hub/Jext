import { afterAll, beforeAll, describe, expect, it } from 'vitest';
import { createServer, type Server } from 'node:http';
import type { AddressInfo } from 'node:net';
import { http } from '@metapraxis/jext-http';
import { ndjson } from '@metapraxis/jext-http/ndjson';

describe('http should decode JSON Lines as an array of values', () => {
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
        'when Content-Type is %s and the ndjson plugin is installed',
        async (type) => {
            const client = http.extend({ use: [ndjson] });

            const { data, error } = await client.get<number[]>(`${origin}/lines`).query({ type });

            expect(error).toBeNull();
            expect(data).toEqual([1, 2]);
        }
    );

    afterAll(async () => {
        server.closeAllConnections();
        await new Promise((resolve) => server.close(resolve));
    });
});
