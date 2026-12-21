/**
 * Scenario C5 · Abort · invariant: every-phase
 *
 * What happens: the user leaves a page at a random moment, and the app aborts its requests. The abort comes in each
 * phase a request can be in: waiting in the queue, waiting between retries, waiting for the headers, reading the
 * body, walking pages.
 *
 * What must hold: in every phase the request ends within 100 ms of the abort with an error whose cause is an
 * `AbortError`, and the server receives no new request after the abort.
 *
 * Why: an abort that works only in some phases leaves requests running after the page is gone; a retry or a next page
 * sent after the abort is work the server does for nobody.
 *
 * Covers: HTTP-REL-04, HTTP-REL-11 · plugins: queue, retry, paginate
 */
import { afterAll, beforeAll, beforeEach, describe, expect, it } from 'vitest';
import { createServer, type Server } from 'node:http';
import type { AddressInfo } from 'node:net';
import { http } from '@metapraxis/jext-http';
import { paginate } from '@metapraxis/jext-http/paginate';
import { queue } from '@metapraxis/jext-http/queue';
import { retry } from '@metapraxis/jext-http/retry';

describe('Abort should end a request in every phase at once', () => {
    let server: Server;
    let url: string;
    let requests: number[] = [];

    beforeAll(async () => {
        server = createServer((request, response) => {
            const path = new URL(request.url ?? '/', 'http://localhost').pathname;

            requests.push(performance.now());

            if (path === '/hang') {
                return;
            }

            if (path === '/busy') {
                response.writeHead(503, { 'Retry-After': '5' }).end();
            } else if (path === '/body') {
                response.writeHead(200, { 'Content-Type': 'application/json' }).write('[1,');
            } else if (path === '/pages') {
                const page = Number(new URL(request.url ?? '/', 'http://localhost').searchParams.get('page') ?? 1);
                const delay = page === 3 ? 10_000 : 0;

                setTimeout(() => {
                    response.writeHead(200, {
                        'Content-Type': 'application/json',
                        Link: `</pages?page=${page + 1}>; rel="next"`,
                    });
                    response.end(JSON.stringify([page]));
                }, delay).unref();
            }
        });

        await new Promise<void>((resolve) => server.listen(0, '127.0.0.1', resolve));
        url = `http://127.0.0.1:${(server.address() as AddressInfo).port}`;
    });

    beforeEach(() => {
        requests = [];
    });

    it.each(['queued', 'retry-wait', 'headers', 'body', 'pages'])('when the abort comes while %s', async (phase) => {
        const api = http.extend({ use: [queue, retry, paginate], queue: { limit: 1 } });
        const controller = new AbortController();
        // The first page that fails, or no error when the walk ends
        const walk = async (pages: AsyncIterable<{ error: unknown }>): Promise<{ error: unknown }> => {
            for await (const page of pages) {
                if (page.error) {
                    return page;
                }
            }

            return { error: null };
        };
        const run = async (): Promise<{ error: unknown }> => {
            if (phase === 'queued') {
                void api.get(`${url}/hang`).signal(controller.signal);

                return api.get(`${url}/hang`).signal(controller.signal);
            }

            if (phase === 'retry-wait') {
                return api.get(`${url}/busy`).retry(3).signal(controller.signal);
            }

            if (phase === 'pages') {
                return walk(api.get<number[]>(`${url}/pages`).signal(controller.signal).paginate());
            }

            return api.get(`${url}/${phase === 'headers' ? 'hang' : 'body'}`).signal(controller.signal);
        };
        const pending = run();

        await new Promise((resolve) => setTimeout(resolve, 150));
        const aborted = performance.now();

        controller.abort();
        const { error } = await pending;

        const took = performance.now() - aborted;

        await new Promise((resolve) => setTimeout(resolve, 100));
        const after = requests.filter((at) => at > aborted).length;

        expect((error as { cause?: Error } | null)?.cause).toHaveProperty('name', 'AbortError');
        expect(took).toBeLessThan(100);
        expect(after).toBe(0);
    });

    afterAll(async () => {
        server.closeAllConnections();
        await new Promise((resolve) => server.close(resolve));
    });
});
