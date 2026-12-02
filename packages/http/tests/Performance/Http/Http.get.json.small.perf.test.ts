import { afterAll, beforeAll, describe, expect, it } from 'vitest';
import { Bench } from 'tinybench';
import axios from 'axios';
import ky from 'ky';
import { createFetch } from 'ofetch';
import { http } from '@metapraxis/jext-http';

/**
 * Performance tests measure, they do not gate CI: timings on shared runners are noisy.
 * Run them with `npm run tests:performance` and compare jext with the clients in the logged table.
 * `fetch` answers from memory, so the table shows the work of each client, not the network; every client gets the
 * same `fetch`, and every variant must return the same value, so a faster variant cannot win by doing less work.
 */
describe('http.get should be measured against fetch, ky, ofetch and axios', () => {
    const user = { id: 1, name: 'Alice', roles: ['admin', 'editor'] };
    const text = JSON.stringify(user);
    const memory = (): Promise<Response> =>
        Promise.resolve(new Response(text, { headers: { 'Content-Type': 'application/json' } }));
    const original = globalThis.fetch;
    const url = 'https://api.example.com/users/1';

    beforeAll(() => {
        globalThis.fetch = memory;
    });

    it('when a small JSON object is read', async () => {
        const ofetch = createFetch({ fetch: memory });
        const kyClient = ky.create({ fetch: memory, retry: 0 });
        const variants: Record<string, () => Promise<unknown>> = {
            fetch: async () => (await fetch(url)).json() as Promise<typeof user>,
            jext: async () => (await http.get<typeof user>(url)).data,
            ky: () => kyClient.get(url).json(),
            ofetch: () => ofetch(url),
            axios: async () => (await axios.get<typeof user>(url, { adapter: 'fetch', env: { fetch: memory } })).data,
        };
        const bench = new Bench({ time: 500, iterations: 20 });

        for (const [name, run] of Object.entries(variants)) {
            bench.add(name, run);
        }

        await bench.run();
        console.info('GET, a small JSON object');
        console.table(bench.table());

        const results = await Promise.all(Object.values(variants).map((run) => run()));

        expect(results).toEqual(results.map(() => user));
    }, 120_000);

    afterAll(() => {
        globalThis.fetch = original;
    });
});
