/**
 * Scenario A5 · Memory · invariant: ceiling
 *
 * What happens: an app reads an NDJSON export of about 150 MB line by line and keeps only a running sum, as a log
 * tail or a long export does.
 *
 * What must hold: the heap the process keeps after a garbage collection grows by less than 48 MB while reading, a
 * third of the data: jext does not keep the lines it already gave away. The heap is measured after a forced collection:
 * without one the number says when V8 last collected, not what jext keeps, and it wobbled around the ceiling.
 *
 * Why: reading a stream line by line is chosen exactly so that the data does not have to fit in memory.
 *
 * Covers: HTTP-STR-07, HTTP-NFR-03 · plugins: ndjson
 */
import { afterAll, beforeAll, describe, expect, it } from 'vitest';
import { createServer, type Server } from 'node:http';
import type { AddressInfo } from 'node:net';
import { setFlagsFromString } from 'node:v8';
import { runInNewContext } from 'node:vm';
import { http } from '@metapraxis/jext-http';
import { ndjson } from '@metapraxis/jext-http/ndjson';

describe('Memory should stay under a ceiling while a large stream is read', () => {
    const lines = 1_000_000;
    const padding = 'x'.repeat(120);
    let server: Server;
    let url: string;
    let collect: () => void;

    beforeAll(async () => {
        // A collector function without the --expose-gc flag of the whole run: a new context picks the flag up
        setFlagsFromString('--expose-gc');
        collect = runInNewContext('gc') as () => void;

        server = createServer((_request, response) => {
            // The writes wait for drain: an async body inside a sync handler
            void (async (): Promise<void> => {
                response.writeHead(200, { 'Content-Type': 'application/x-ndjson' });

                for (let id = 0; id < lines; id++) {
                    const written = response.write(`{"id":${id},"value":1,"padding":"${padding}"}\n`);

                    if (!written) {
                        await new Promise((resolve) => response.once('drain', resolve));
                    }
                }

                response.end();
            })();
        });

        await new Promise<void>((resolve) => server.listen(0, '127.0.0.1', resolve));
        url = `http://127.0.0.1:${(server.address() as AddressInfo).port}/export`;
    });

    it('when a 150 MB export is read line by line', async () => {
        const api = http.extend({ use: [ndjson] });

        collect();

        const start = process.memoryUsage().heapUsed;
        let peak = 0;
        let sum = 0;
        let count = 0;

        for await (const line of api.ndjson<{ value: number }>(url)) {
            sum += line.value;
            count += 1;

            if (count % 50_000 === 0) {
                collect();
                peak = Math.max(peak, process.memoryUsage().heapUsed - start);
            }
        }

        const megabytes = Math.round(peak / 1024 / 1024);

        console.log(`Memory: ${count} lines, heap peak +${megabytes} MB`);
        expect(sum).toBe(lines);
        expect(megabytes).toBeLessThan(48);
    });

    afterAll(async () => {
        server.closeAllConnections();
        await new Promise((resolve) => server.close(resolve));
    });
});
