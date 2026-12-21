/**
 * Scenario A4 · Download · invariant: progress
 *
 * What happens: an app downloads a 24 MiB report with `onDownloadProgress` and shows a progress bar. The server
 * sends the body in uneven chunks with pauses, like a slow mobile network.
 *
 * What must hold: `loaded` only grows, never passes `total`, and the last event has `loaded === total`; the data is
 * the whole file.
 *
 * Why: a bar that jumps back, passes 100% or stops at 99% is the first thing a user reports.
 *
 * Covers: HTTP-PRG-02, HTTP-PRG-03 · plugins: progress, binary
 */
import { afterAll, beforeAll, describe, expect, it } from 'vitest';
import { randomBytes } from 'node:crypto';
import { createServer, type Server } from 'node:http';
import type { AddressInfo } from 'node:net';
import { http } from '@metapraxis/jext-http';
import { binary } from '@metapraxis/jext-http/binary';
import { progress } from '@metapraxis/jext-http/progress';

describe('Download should report progress that only grows and ends at the total', () => {
    const file = randomBytes(24 * 1024 * 1024);
    let server: Server;
    let url: string;

    beforeAll(async () => {
        server = createServer((_request, response) => {
            // The writes wait for drain: an async body inside a sync handler
            void (async (): Promise<void> => {
                response.writeHead(200, { 'Content-Type': 'application/octet-stream', 'Content-Length': file.length });

                for (let offset = 0, step = 1; offset < file.length; step++) {
                    const size = ((step * 7919) % 900_000) + 1000;

                    response.write(file.subarray(offset, offset + size));
                    offset += size;

                    if (step % 8 === 0) {
                        await new Promise((resolve) => setTimeout(resolve, 5));
                    }
                }

                response.end();
            })();
        });

        await new Promise<void>((resolve) => server.listen(0, '127.0.0.1', resolve));
        url = `http://127.0.0.1:${(server.address() as AddressInfo).port}/report.bin`;
    });

    it('when a large file arrives in uneven chunks with pauses', async () => {
        const api = http.extend({ use: [binary, progress] });
        const events: { loaded: number; total: number | null }[] = [];
        const request = api
            .get<ArrayBuffer>(url)
            .as('arrayBuffer')
            .onDownloadProgress(({ loaded, total }) => events.push({ loaded, total: total ?? null }));

        const { data } = await request;

        const grows = events.every((event, index) => index === 0 || event.loaded >= events[index - 1].loaded);
        const within = events.every(({ loaded, total }) => total === null || loaded <= total);
        const last = events.at(-1);

        console.log(`Download: ${events.length} progress events`);
        expect(grows).toBe(true);
        expect(within).toBe(true);
        expect(last).toEqual({ loaded: file.length, total: file.length });
        expect(Buffer.from(data ?? new ArrayBuffer(0)).equals(file)).toBe(true);
    });

    afterAll(async () => {
        server.closeAllConnections();
        await new Promise((resolve) => server.close(resolve));
    });
});
