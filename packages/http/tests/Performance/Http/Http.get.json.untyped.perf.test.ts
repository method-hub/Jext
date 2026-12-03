import { afterAll, beforeAll, describe, expect, it } from 'vitest';
import { Bench } from 'tinybench';
import axios from 'axios';
import ky from 'ky';
import { createFetch } from 'ofetch';
import { http } from '@metapraxis/jext-http';

/**
 * Performance tests measure, they do not gate CI: timings on shared runners are noisy.
 * A response without Content-Type whose body is JSON: jext and ofetch find it by the body, ky is told with `.json()`,
 * axios parses any string. `fetch` answers from memory, every variant returns the same object.
 */
describe('http.get should be measured against fetch, ky, ofetch and axios on a body without Content-Type', () => {
    const users = Array.from({ length: 200 }, (_, id) => ({ id, name: `User ${id}`, roles: ['editor'] }));
    // Bytes, not a string: a string body would get Content-Type text/plain from the Response itself
    const bytes = new TextEncoder().encode(JSON.stringify(users));
    const memory = (): Promise<Response> => Promise.resolve(new Response(bytes));
    const original = globalThis.fetch;
    const url = 'https://api.example.com/users';

    beforeAll(() => {
        globalThis.fetch = memory;
    });

    it('when a JSON array of 200 objects comes without Content-Type', async () => {
        const ofetch = createFetch({ fetch: memory });
        const kyClient = ky.create({ fetch: memory, retry: 0 });
        const variants: Record<string, () => Promise<unknown>> = {
            fetch: async () => (await fetch(url)).json() as Promise<typeof users>,
            jext: async () => (await http.get<typeof users>(url)).data,
            ky: () => kyClient.get(url).json(),
            ofetch: () => ofetch(url),
            axios: async () => (await axios.get<typeof users>(url, { adapter: 'fetch', env: { fetch: memory } })).data,
        };
        const bench = new Bench({ time: 500, iterations: 20 });

        for (const [name, run] of Object.entries(variants)) {
            bench.add(name, run);
        }

        await bench.run();
        console.info('GET, a JSON array of 200 objects without Content-Type');
        console.table(bench.table());

        const results = await Promise.all(Object.values(variants).map((run) => run()));

        expect(results).toEqual(results.map(() => users));
    }, 120_000);

    afterAll(() => {
        globalThis.fetch = original;
    });
});
