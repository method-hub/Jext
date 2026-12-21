/**
 * Scenario A3 · Upload · invariant: stream-not-repeated
 *
 * What happens: an app uploads a 32 MiB file as a `ReadableStream` with a PUT and `retry: 3`. The server drops the
 * connection when 60% of the body has arrived.
 *
 * What must hold: the request ends with an error of status 0, and the server sees exactly one attempt. A stream can be
 * read only once, so a retry would send an empty or partial body and the server would store a broken file.
 *
 * Why: a silent retry of a consumed stream is data corruption that looks like success.
 *
 * Covers: HTTP-REL-03, HTTP-RES-03 · plugins: retry
 */
import { afterAll, beforeAll, describe, expect, it } from 'vitest';
import { createServer, type Server } from 'node:http';
import type { AddressInfo } from 'node:net';
import { http } from '@metapraxis/jext-http';
import { retry } from '@metapraxis/jext-http/retry';

describe('Upload should never repeat a stream body', () => {
    const size = 32 * 1024 * 1024;
    const chunk = new Uint8Array(1024 * 1024).fill(7);
    let server: Server;
    let url: string;
    let attempts = 0;

    beforeAll(async () => {
        server = createServer((request) => {
            let length = 0;

            attempts += 1;
            request.on('data', (part: Buffer) => {
                length += part.length;

                if (length >= size * 0.6) {
                    request.socket.destroy();
                }
            });
        });

        await new Promise<void>((resolve) => server.listen(0, '127.0.0.1', resolve));
        url = `http://127.0.0.1:${(server.address() as AddressInfo).port}/files/report.bin`;
    });

    it('when the connection drops at 60% of a stream upload with retries on', async () => {
        const api = http.extend({ use: [retry] });
        let sent = 0;
        const body = new ReadableStream<Uint8Array>({
            pull(controller) {
                if (sent >= size) {
                    controller.close();

                    return;
                }

                sent += chunk.length;
                controller.enqueue(chunk);
            },
        });
        const request = api.put(url).body(body).retry({ limit: 3, delay: 10 });

        const { error } = await request;

        console.log(`Upload: ${attempts} attempt(s), ${sent} bytes produced`);
        expect(error?.status).toBe(0);
        expect(attempts).toBe(1);
    });

    afterAll(async () => {
        server.closeAllConnections();
        await new Promise((resolve) => server.close(resolve));
    });
});
