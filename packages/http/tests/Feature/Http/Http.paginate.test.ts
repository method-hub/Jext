import { afterAll, beforeAll, describe, expect, it } from 'vitest';
import { createServer, type Server } from 'node:http';
import type { AddressInfo } from 'node:net';
import { http } from '@metapraxis/jext-http';
import { paginate } from '@metapraxis/jext-http/paginate';

describe('http should walk the pages by the Link header', () => {
    let server: Server;
    let origin: string;

    beforeAll(async () => {
        server = createServer((request, response) => {
            const url = new URL(request.url ?? '/', 'http://localhost');
            const page = Number(url.searchParams.get('page') ?? 1);
            const headers: Record<string, string> = { 'Content-Type': 'application/json' };

            if (page < 3) {
                headers.Link = `<${origin}/users?page=${page + 1}>; rel="next"`;
            }

            response.writeHead(200, headers).end(JSON.stringify([`user ${page}`]));
        });

        await new Promise<void>((resolve) => server.listen(0, '127.0.0.1', resolve));
        origin = `http://127.0.0.1:${(server.address() as AddressInfo).port}`;
    });

    it('when the server links three pages', async () => {
        const api = http.extend({ use: [paginate], baseUrl: origin });
        const users: string[] = [];

        for await (const { data } of api.get<string[]>('/users').query({ page: 1 }).paginate()) {
            users.push(...(data ?? []));
        }

        expect(users).toEqual(['user 1', 'user 2', 'user 3']);
    });

    afterAll(async () => {
        server.closeAllConnections();
        await new Promise((resolve) => server.close(resolve));
    });
});
