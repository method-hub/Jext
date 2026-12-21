/**
 * Scenario A2 · Leviathan · invariant: pipe
 *
 * What happens: an app moves 16 files of 4 MiB from one server to another without keeping them in memory: it gets
 * each file as a `Response` and passes `response.body` straight into `.body()` of a PUT to the target, four files
 * at a time. The client is set up as in the experiment: a token (`auth`), a rate limit (`queue`), retries of GETs
 * (`retry`) and `dedupe`.
 *
 * What must hold: every PUT succeeds, and the SHA-256 the target computes equals the one of the source file. The
 * stream is never "disturbed or locked" (issue #95).
 *
 * Why: streaming one server into another is the only way to move large data in a browser tab or a small worker;
 * if the stream breaks, the app has to fall back to buffering whole files.
 *
 * Covers: HTTP-REQ-05, HTTP-FMT-10 · plugins: auth, queue, retry, dedupe · issue #95
 */
import { afterAll, beforeAll, describe, expect, it } from 'vitest';
import { createHash, randomBytes } from 'node:crypto';
import { createServer, type Server } from 'node:http';
import type { AddressInfo } from 'node:net';
import { http } from '@metapraxis/jext-http';
import { auth } from '@metapraxis/jext-http/auth';
import { dedupe } from '@metapraxis/jext-http/dedupe';
import { queue } from '@metapraxis/jext-http/queue';
import { retry } from '@metapraxis/jext-http/retry';

describe('Leviathan should pipe every file whole from one server into another', () => {
    const files = Array.from({ length: 16 }, () => randomBytes(4 * 1024 * 1024));
    const expected = files.map((file) => createHash('sha256').update(file).digest('hex'));
    const received = new Map<number, string>();
    let source: Server;
    let target: Server;
    let sourceUrl: string;
    let targetUrl: string;

    beforeAll(async () => {
        source = createServer((request, response) => {
            const file = files[Number(request.url?.split('/').pop())];

            response.writeHead(200, { 'Content-Type': 'application/octet-stream', 'Content-Length': file.length });
            response.end(file);
        });
        target = createServer((request, response) => {
            const hash = createHash('sha256');

            request.on('data', (chunk: Buffer) => hash.update(chunk));
            request.on('end', () => {
                received.set(Number(request.url?.split('/').pop()), hash.digest('hex'));
                response.writeHead(201, { 'Content-Type': 'application/json' }).end('{"ok":true}');
            });
        });

        await new Promise<void>((resolve) => source.listen(0, '127.0.0.1', resolve));
        await new Promise<void>((resolve) => target.listen(0, '127.0.0.1', resolve));
        sourceUrl = `http://127.0.0.1:${(source.address() as AddressInfo).port}/files`;
        targetUrl = `http://127.0.0.1:${(target.address() as AddressInfo).port}/files`;
    });

    it('when each download body is piped into an upload, four at a time', async () => {
        const api = http.extend({
            use: [auth, queue, retry, dedupe],
            auth: { token: () => 'secret' },
            queue: { limit: 4, rate: { count: 30, per: 1000 } },
            retry: 2,
        });
        const move = async (id: number): Promise<string | null> => {
            const { data: response, error } = await api.get(`${sourceUrl}/${id}`).as('response');

            if (error) {
                return error.message;
            }

            const put = await api.put(`${targetUrl}/${id}`).body(response.body).retry(0);

            return put.error ? put.error.message : null;
        };
        const batches = [0, 4, 8, 12].map((start) => [0, 1, 2, 3].map((offset) => start + offset));
        const errors: (string | null)[] = [];

        for (const batch of batches) {
            errors.push(...(await Promise.all(batch.map(move))));
        }

        const hashes = files.map((_, id) => received.get(id));

        console.log(`Leviathan: ${received.size} of ${files.length} files moved`);
        expect(errors.filter(Boolean)).toEqual([]);
        expect(hashes).toEqual(expected);
    });

    afterAll(async () => {
        source.closeAllConnections();
        target.closeAllConnections();
        await new Promise((resolve) => source.close(resolve));
        await new Promise((resolve) => target.close(resolve));
    });
});
