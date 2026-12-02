import { afterAll, beforeAll, describe, expect, it } from 'vitest';
import { createServer, type Server } from 'node:http';
import type { AddressInfo } from 'node:net';
import { http } from '@metapraxis/jext-http';
import { progress } from '@metapraxis/jext-http/progress';
import type { Progress } from '@Http/Contract/Progress';

describe('http should report the download and decode the JSON', () => {
    let server: Server;
    let origin: string;

    beforeAll(async () => {
        const reply = new Response('[{"id":1},{"id":2}]', {
            headers: { 'Content-Type': 'application/json', 'Content-Length': '19' },
        });
        const payload = Buffer.from(await reply.arrayBuffer());

        server = createServer((_request, response) => {
            response.writeHead(reply.status, Object.fromEntries(reply.headers));
            response.end(payload);
        });

        await new Promise<void>((resolve) => server.listen(0, '127.0.0.1', resolve));
        origin = `http://127.0.0.1:${(server.address() as AddressInfo).port}`;
    });

    it('when onDownloadProgress is chained', async () => {
        const client = http.extend({ use: [progress] });
        const reports: Progress[] = [];
        const request = client
            .get<Array<{ id: number }>>(`${origin}/users`)
            .onDownloadProgress((report) => reports.push(report));

        const { data } = await request;

        expect(data).toEqual([{ id: 1 }, { id: 2 }]);
        expect(reports[reports.length - 1]).toEqual({ loaded: 19, total: 19, percent: 100 });
    });

    afterAll(async () => {
        server.closeAllConnections();
        await new Promise((resolve) => server.close(resolve));
    });
});
