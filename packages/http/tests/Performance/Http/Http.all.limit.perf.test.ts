import { afterAll, beforeAll, describe, expect, it } from 'vitest';
import { Bench } from 'tinybench';
import axios from 'axios';
import ky from 'ky';
import { createFetch } from 'ofetch';
import { http } from '@metapraxis/jext-http';
import { queue } from '@metapraxis/jext-http/queue';

/**
 * Performance tests measure, they do not gate CI: timings on shared runners are noisy.
 * Eight requests, no more than four in flight: jext with `api.all(requests, { limit: 4 })`, the others with the same
 * small pool of workers lesson 65 writes by hand, whose signal cancels the rest after an error, as the group does. `fetch` answers from memory with the id it was asked for.
 */
describe('api.all should be measured against fetch, ky, ofetch and axios with a pool of workers', () => {
    const ids = [1, 2, 3, 4, 5, 6, 7, 8];
    const memory = (input: RequestInfo | URL): Promise<Response> => {
        const id = Number(
            String(input instanceof Request ? input.url : input)
                .split('/')
                .pop()
        );

        return Promise.resolve(Response.json({ id }));
    };
    const original = globalThis.fetch;
    const base = 'https://api.example.com/users';

    /**
     * @summary Runs the tasks with no more than `limit` at once, as lesson 65 does without a group: the first error
     * cancels the rest through the signal.
     *
     * @param tasks - The tasks; each gets the signal of the pool.
     * @param limit - How many may run at once.
     * @returns What the tasks resolve with, in their order.
     */
    async function limited<T>(tasks: Array<(signal: AbortSignal) => Promise<T>>, limit: number): Promise<T[]> {
        const controller = new AbortController();
        const results: T[] = [];
        let next = 0;
        const worker = async (): Promise<void> => {
            while (next < tasks.length) {
                const index = next;

                next += 1;
                results[index] = await tasks[index](controller.signal);
            }
        };

        try {
            await Promise.all(Array.from({ length: limit }, worker));
        } catch (error) {
            controller.abort();
            throw error;
        }

        return results;
    }

    beforeAll(() => {
        globalThis.fetch = memory;
    });

    it('when eight users are read four at a time', async () => {
        const api = http.extend({ use: [queue] });
        const ofetch = createFetch({ fetch: memory });
        const kyClient = ky.create({ fetch: memory, retry: 0 });
        const variants: Record<string, () => Promise<unknown>> = {
            fetch: () =>
                limited(
                    ids.map(
                        (id) => async (signal) => (await fetch(`${base}/${id}`, { signal })).json() as Promise<unknown>
                    ),
                    4
                ),
            jext: async () =>
                (
                    await api.all(
                        ids.map((id) => api.get<{ id: number }>(`${base}/${id}`)),
                        { limit: 4 }
                    )
                ).data,
            ky: () =>
                limited(
                    ids.map((id) => (signal) => kyClient.get(`${base}/${id}`, { signal }).json()),
                    4
                ),
            ofetch: () =>
                limited(
                    ids.map((id) => (signal) => ofetch(`${base}/${id}`, { signal })),
                    4
                ),
            axios: () =>
                limited(
                    ids.map(
                        (id) => async (signal) =>
                            (await axios.get(`${base}/${id}`, { adapter: 'fetch', env: { fetch: memory }, signal }))
                                .data as unknown
                    ),
                    4
                ),
        };
        const bench = new Bench({ time: 500, iterations: 20 });

        for (const [name, run] of Object.entries(variants)) {
            bench.add(name, run);
        }

        await bench.run();
        console.info('Eight GET requests, four at a time');
        console.table(bench.table());

        const results = await Promise.all(Object.values(variants).map((run) => run()));
        const expected = ids.map((id) => ({ id }));

        expect(results).toEqual(results.map(() => expected));
    }, 120_000);

    afterAll(() => {
        globalThis.fetch = original;
    });
});
