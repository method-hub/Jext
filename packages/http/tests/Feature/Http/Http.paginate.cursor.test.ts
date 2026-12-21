import { afterAll, beforeAll, describe, expect, it } from 'vitest';
import { createServer, type Server } from 'node:http';
import type { AddressInfo } from 'node:net';
import { http } from '@metapraxis/jext-http';
import { paginate } from '@metapraxis/jext-http/paginate';

/** A page of the feed: its items and the cursor of the next one. */
interface Feed {
    items: number[];
    after: string | null;
}

describe('http should walk the pages by a cursor in the body', () => {
    let server: Server;
    let origin: string;

    beforeAll(async () => {
        server = createServer((request, response) => {
            const after = new URL(request.url ?? '/', 'http://localhost').searchParams.get('after');
            const feed: Feed = after ? { items: [3], after: null } : { items: [1, 2], after: 'b' };

            response.writeHead(200, { 'Content-Type': 'application/json' }).end(JSON.stringify(feed));
        });

        await new Promise<void>((resolve) => server.listen(0, '127.0.0.1', resolve));
        origin = `http://127.0.0.1:${(server.address() as AddressInfo).port}`;
    });

    it('when next builds the URL from the cursor', async () => {
        const api = http.extend({ use: [paginate], baseUrl: origin });
        const items: number[] = [];
        const pages = api.get<Feed>('/feed').paginate({ next: (feed) => feed.after && `/feed?after=${feed.after}` });

        for await (const { data } of pages) {
            items.push(...(data?.items ?? []));
        }

        expect(items).toEqual([1, 2, 3]);
    });

    afterAll(async () => {
        server.closeAllConnections();
        await new Promise((resolve) => server.close(resolve));
    });
});
