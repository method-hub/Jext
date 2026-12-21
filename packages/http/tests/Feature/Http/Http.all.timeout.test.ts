import { afterAll, beforeAll, describe, expect, it } from 'vitest';
import { createServer, type Server } from 'node:http';
import type { AddressInfo } from 'node:net';
import { http } from '@metapraxis/jext-http';
import { queue } from '@metapraxis/jext-http/queue';

describe('http.all should cancel the group when it takes longer than its timeout', () => {
    let server: Server;
    let api: ReturnType<typeof http.extend<[typeof queue]>>;
    let running = 0;
    let most = 0;
    const cancelled: string[] = [];

    beforeAll(async () => {
        // /users/N answers after 20 ms, /missing with 404 at once, /down with 503 at once, /slow after a second
        server = createServer((request, response) => {
            const path = request.url ?? '';
            const users = path.startsWith('/users/') ? 20 : 0;
            const delay = path === '/slow' ? 1000 : users;
            const status = ({ '/missing': 404, '/down': 503 } as Record<string, number>)[path] ?? 200;
            const timer = setTimeout(() => {
                running -= 1;
                response.writeHead(status, { 'Content-Type': 'application/json' });
                response.end(JSON.stringify(status === 200 ? { path } : { message: `${status}` }));
            }, delay);

            running += 1;
            most = Math.max(most, running);
            request.on('close', () => {
                if (!response.writableEnded) {
                    clearTimeout(timer);
                    running -= 1;
                    cancelled.push(path);
                }
            });
        });

        await new Promise<void>((resolve) => server.listen(0, '127.0.0.1', resolve));
        api = http.extend({ baseUrl: `http://127.0.0.1:${(server.address() as AddressInfo).port}`, use: [queue] });
    });

    it('when a request of the group is slower than the timeout', async () => {
        const requests = [api.get<{ path: string }>('/users/1'), api.get<{ path: string }>('/slow')];

        const { error } = await api.all(requests, { timeout: 100 });

        expect(error?.status).toBe(0);
        expect(error?.message).toBe('The request timed out');
    });

    afterAll(async () => {
        server.closeAllConnections();
        await new Promise((resolve) => server.close(resolve));
    });
});
