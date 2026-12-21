// @vitest-environment jsdom-with-fetch

import { afterAll, beforeAll, describe, expect, it } from 'vitest';
import { createServer, type Server } from 'node:http';
import type { AddressInfo } from 'node:net';
import { http, type Progress } from '@metapraxis/jext-http';
import { progress } from '@metapraxis/jext-http/progress';

describe('http should report the upload and decode the answer through the chain', () => {
    let server: Server;
    let origin: string;

    beforeAll(async () => {
        server = createServer((request, response) => {
            // jsdom checks CORS: a JSON body makes XMLHttpRequest ask with OPTIONS first
            const cors = {
                'Access-Control-Allow-Origin': '*',
                'Access-Control-Allow-Headers': 'Content-Type',
                'Access-Control-Allow-Methods': 'POST',
            };

            if (request.method === 'OPTIONS') {
                response.writeHead(204, cors).end();

                return;
            }

            let body = '';

            request.setEncoding('utf8').on('data', (chunk: string) => (body += chunk));
            request.on('end', () => {
                const { name } = JSON.parse(body) as { name: string };

                response
                    .writeHead(201, { ...cors, 'Content-Type': 'application/json' })
                    .end(JSON.stringify({ id: 9, name }));
            });
        });

        await new Promise<void>((resolve) => server.listen(0, '127.0.0.1', resolve));
        origin = `http://127.0.0.1:${(server.address() as AddressInfo).port}`;
    });

    it('when onUploadProgress is chained on a POST', async () => {
        const client = http.extend({ use: [progress] });
        const reports: Progress[] = [];
        const request = client
            .post<{ id: number; name: string }>(`${origin}/users`)
            .body({ name: 'Alice' })
            .onUploadProgress((report) => reports.push(report));

        const { data } = await request;

        expect(data).toEqual({ id: 9, name: 'Alice' });
        expect(reports[reports.length - 1]).toEqual({ loaded: 16, total: 16, percent: 100 });
    });

    afterAll(async () => {
        server.closeAllConnections();
        await new Promise((resolve) => server.close(resolve));
    });
});
