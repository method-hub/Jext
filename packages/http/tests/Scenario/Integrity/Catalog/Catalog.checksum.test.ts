/**
 * Scenario A1 · Catalog · invariant: checksum
 *
 * What happens: an app syncs a catalog of 20 000 items from an NDJSON export. The server cuts the connection three
 * times in the middle of a line (at items 3 000, 9 000 and 15 000). After each cut the app asks again from the
 * number of items it already has (`?from=N`).
 *
 * What must hold: the SHA-256 of the items the app collected equals the SHA-256 of the server's catalog: no item is
 * lost, doubled or cut in half.
 *
 * Why: a sync that silently loses or doubles a line corrupts the local copy, and nobody notices until much later.
 *
 * Covers: HTTP-STR-05, HTTP-STR-07 · plugins: ndjson
 */
import { afterAll, beforeAll, describe, expect, it } from 'vitest';
import { createHash } from 'node:crypto';
import { createServer, type Server } from 'node:http';
import type { AddressInfo } from 'node:net';
import { http } from '@metapraxis/jext-http';
import { ndjson } from '@metapraxis/jext-http/ndjson';

interface Item {
    id: number;
    name: string;
    price: number;
}

describe('Catalog should arrive whole after cut streams', () => {
    const total = 20_000;
    const cuts = [3_000, 9_000, 15_000];
    const items: Item[] = Array.from({ length: total }, (_, id) => ({
        id,
        name: `item ${id}`,
        price: (id * 37) % 1000,
    }));
    const expected = createHash('sha256').update(JSON.stringify(items)).digest('hex');
    let server: Server;
    let url: string;
    let connections = 0;

    beforeAll(async () => {
        server = createServer((request, response) => {
            const from = Number(new URL(request.url ?? '/', 'http://localhost').searchParams.get('from') ?? 0);
            const cut = cuts.find((at) => at > from);

            connections += 1;
            response.writeHead(200, { 'Content-Type': 'application/x-ndjson' });

            for (let id = from; id < total; id++) {
                const line = `${JSON.stringify(items[id])}\n`;

                if (id === cut) {
                    // Let the lines written so far reach the client, then drop the connection mid-line
                    response.write(line.slice(0, 10), () => setTimeout(() => response.socket?.destroy(), 50));

                    return;
                }

                response.write(line);
            }

            response.end();
        });

        await new Promise<void>((resolve) => server.listen(0, '127.0.0.1', resolve));
        url = `http://127.0.0.1:${(server.address() as AddressInfo).port}/catalog`;
    });

    it('when the export is cut three times in the middle of a line', async () => {
        const api = http.extend({ use: [ndjson] });
        const received: Item[] = [];
        // One pass over the export; false when the connection was cut before its end
        const pass = async (): Promise<boolean> => {
            try {
                for await (const item of api.ndjson<Item>(url).query({ from: received.length })) {
                    received.push(item);
                }

                return true;
            } catch {
                return false;
            }
        };
        // After a cut, ask again from the items we already have
        const sync = async (): Promise<void> => {
            for (let attempt = 0; attempt < 10 && !(await pass()); attempt++) {
                // the next pass starts where this one stopped
            }
        };

        await sync();

        const actual = createHash('sha256').update(JSON.stringify(received)).digest('hex');

        console.log(`Catalog: ${received.length} items over ${connections} connections`);
        expect(actual).toEqual(expected);
        expect(connections).toBe(cuts.length + 1);
    });

    afterAll(async () => {
        server.closeAllConnections();
        await new Promise((resolve) => server.close(resolve));
    });
});
