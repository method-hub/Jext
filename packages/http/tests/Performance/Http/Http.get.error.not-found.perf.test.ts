import { afterAll, beforeAll, describe, expect, it } from 'vitest';
import { Bench } from 'tinybench';
import axios from 'axios';
import ky, { HTTPError } from 'ky';
import { createFetch, FetchError } from 'ofetch';
import { http } from '@metapraxis/jext-http';

interface Failure {
    status: number;
    body: unknown;
}

/**
 * Performance tests measure, they do not gate CI: timings on shared runners are noisy.
 * An error status with a JSON body: jext returns it as `error`, ky, ofetch and axios throw their own error, which
 * the variant catches. Every variant returns the status and the decoded body.
 */
describe('http.get should be measured against fetch, ky, ofetch and axios on an error status', () => {
    const problem = { message: 'User 404 not found' };
    const memory = (): Promise<Response> =>
        Promise.resolve(Response.json(problem, { status: 404, statusText: 'Not Found' }));
    const expected: Failure = { status: 404, body: problem };
    const original = globalThis.fetch;
    const url = 'https://api.example.com/users/404';

    beforeAll(() => {
        globalThis.fetch = memory;
    });

    it('when the server answers 404 with a JSON body', async () => {
        const ofetch = createFetch({ fetch: memory });
        const kyClient = ky.create({ fetch: memory, retry: 0 });
        const variants: Record<string, () => Promise<Failure | null>> = {
            fetch: async () => {
                const response = await fetch(url);

                return response.ok ? null : { status: response.status, body: await response.json() };
            },
            jext: async () => {
                const { error } = await http.get(url);

                return error && { status: error.status, body: error.data };
            },
            ky: async () => {
                try {
                    await kyClient.get(url).json();

                    return null;
                } catch (error: unknown) {
                    return error instanceof HTTPError ? { status: error.response.status, body: error.data } : null;
                }
            },
            ofetch: async () => {
                try {
                    await ofetch(url, { retry: 0 });

                    return null;
                } catch (error: unknown) {
                    return error instanceof FetchError ? { status: error.status ?? 0, body: error.data } : null;
                }
            },
            axios: async () => {
                try {
                    await axios.get(url, { adapter: 'fetch', env: { fetch: memory } });

                    return null;
                } catch (error: unknown) {
                    return axios.isAxiosError(error) && error.response
                        ? { status: error.response.status, body: error.response.data }
                        : null;
                }
            },
        };
        const bench = new Bench({ time: 500, iterations: 20 });

        for (const [name, run] of Object.entries(variants)) {
            bench.add(name, run);
        }

        await bench.run();
        console.info('GET, a 404 with a JSON body');
        console.table(bench.table());

        const results = await Promise.all(Object.values(variants).map((run) => run()));

        expect(results).toEqual(results.map(() => expected));
    }, 120_000);

    afterAll(() => {
        globalThis.fetch = original;
    });
});
