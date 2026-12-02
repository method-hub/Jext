import { afterAll, beforeAll, describe, expect, it } from 'vitest';
import { Bench } from 'tinybench';
import axios from 'axios';
import ky from 'ky';
import { createFetch } from 'ofetch';
import { http } from '@metapraxis/jext-http';

interface User {
    id: number;
    name: string;
    email: string;
    roles: string[];
}

/**
 * Performance tests measure, they do not gate CI: timings on shared runners are noisy.
 * A large body shows the cost of reading and parsing it, which every client leaves to `response.json()` or
 * `JSON.parse`; the overhead of the client is the same small amount as for a small body.
 */
describe('http.get should be measured against fetch, ky, ofetch and axios on a large body', () => {
    const users: User[] = Array.from({ length: 5000 }, (_, id) => ({
        id,
        name: `User ${id}`,
        email: `user${id}@example.com`,
        roles: id % 2 === 0 ? ['admin', 'editor'] : ['viewer'],
    }));
    const text = JSON.stringify(users);
    const memory = (): Promise<Response> =>
        Promise.resolve(new Response(text, { headers: { 'Content-Type': 'application/json' } }));
    const original = globalThis.fetch;
    const url = 'https://api.example.com/users';

    beforeAll(() => {
        globalThis.fetch = memory;
    });

    it('when a JSON array of 5000 objects is read', async () => {
        const ofetch = createFetch({ fetch: memory });
        const kyClient = ky.create({ fetch: memory, retry: 0 });
        const variants: Record<string, () => Promise<unknown>> = {
            fetch: async () => (await fetch(url)).json() as Promise<User[]>,
            jext: async () => (await http.get<User[]>(url)).data,
            ky: () => kyClient.get(url).json<User[]>(),
            ofetch: () => ofetch<User[]>(url),
            axios: async () => (await axios.get<User[]>(url, { adapter: 'fetch', env: { fetch: memory } })).data,
        };
        const bench = new Bench({ time: 500, iterations: 20 });

        for (const [name, run] of Object.entries(variants)) {
            bench.add(name, run);
        }

        await bench.run();
        console.info(`GET, a JSON array of ${users.length} objects (${Math.round(text.length / 1024)} KB)`);
        console.table(bench.table());

        const results = await Promise.all(Object.values(variants).map((run) => run()));

        expect(results).toEqual(results.map(() => users));
    }, 120_000);

    afterAll(() => {
        globalThis.fetch = original;
    });
});
