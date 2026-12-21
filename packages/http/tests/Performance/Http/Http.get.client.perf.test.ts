import { afterAll, beforeAll, describe, expect, it } from 'vitest';
import { Bench } from 'tinybench';
import axios from 'axios';
import ky from 'ky';
import { createFetch } from 'ofetch';
import { http } from '@metapraxis/jext-http';
import type { BeforeRequest } from '@metapraxis/jext-http';
import { hooks } from '@metapraxis/jext-http/hooks';

/**
 * Performance tests measure, they do not gate CI: timings on shared runners are noisy.
 * A client for one API, as apps use it: a base URL, a token in the headers and a hook that adds a header to every
 * request. `fetch` answers from memory with what it received, so a client that skips a header returns another value.
 */
describe('a configured client should be measured against fetch, ky, ofetch and axios', () => {
    const base = 'https://api.example.com/v2';
    const token = 'Bearer secret';
    const memory = (input: RequestInfo | URL, init?: RequestInit): Promise<Response> => {
        const request = new Request(input, init);
        const seen = {
            url: request.url,
            authorization: request.headers.get('authorization'),
            trace: request.headers.get('x-trace'),
        };

        return Promise.resolve(Response.json(seen));
    };
    const expected = { url: `${base}/users/1`, authorization: token, trace: '1' };
    const original = globalThis.fetch;

    beforeAll(() => {
        globalThis.fetch = memory;
    });

    it('when a client with a base URL, a header and a beforeRequest hook reads JSON', async () => {
        const trace: BeforeRequest = ({ url, init }) => {
            const headers = new Headers(init.headers);

            headers.set('X-Trace', '1');

            return { url, init: { ...init, headers } };
        };
        const api = http.extend({
            baseUrl: base,
            headers: { Authorization: token },
            use: [hooks],
            hooks: { beforeRequest: [trace] },
        });
        const kyClient = ky.create({
            fetch: memory,
            retry: 0,
            prefix: base,
            headers: { Authorization: token },
            hooks: { beforeRequest: [({ request }) => request.headers.set('X-Trace', '1')] },
        });
        const ofetch = createFetch({ fetch: memory }).create({
            baseURL: base,
            headers: { Authorization: token },
            onRequest: ({ options }) => options.headers.set('X-Trace', '1'),
        });
        const axiosClient = axios.create({
            baseURL: base,
            headers: { Authorization: token },
            adapter: 'fetch',
            env: { fetch: memory },
        });

        axiosClient.interceptors.request.use((config) => {
            config.headers.set('X-Trace', '1');

            return config;
        });
        const variants: Record<string, () => Promise<unknown>> = {
            fetch: async () => {
                const headers = { Authorization: token, 'X-Trace': '1' };

                return (await fetch(`${base}/users/1`, { headers })).json() as Promise<typeof expected>;
            },
            jext: async () => (await api.get<typeof expected>('/users/1')).data,
            ky: () => kyClient.get('users/1').json<typeof expected>(),
            ofetch: () => ofetch<typeof expected>('/users/1'),
            axios: async () => (await axiosClient.get<typeof expected>('/users/1')).data,
        };
        const bench = new Bench({ time: 500, iterations: 20 });

        for (const [name, run] of Object.entries(variants)) {
            bench.add(name, run);
        }

        await bench.run();
        console.info('GET through a client: base URL, Authorization, a beforeRequest hook');
        console.table(bench.table());

        const results = await Promise.all(Object.values(variants).map((run) => run()));

        expect(results).toEqual(results.map(() => expected));
    }, 120_000);

    afterAll(() => {
        globalThis.fetch = original;
    });
});
