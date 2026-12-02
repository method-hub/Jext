import { afterAll, beforeAll, describe, expect, it } from 'vitest';
import { Bench } from 'tinybench';
import axios from 'axios';
import ky from 'ky';
import { createFetch } from 'ofetch';
import { http } from '@metapraxis/jext-http';

interface Draft {
    name: string;
    roles: string[];
}

/**
 * Performance tests measure, they do not gate CI: timings on shared runners are noisy.
 * Every client serializes the same object, and `fetch` answers from memory with what it received, so each one also
 * pays for encoding the body and setting its Content-Type.
 */
describe('http.post should be measured against fetch, ky, ofetch and axios', () => {
    const draft: Draft = { name: 'Alice', roles: ['admin', 'editor'] };
    const created = { id: 1, ...draft };
    // ky and axios hand fetch a Request, ofetch and jext a URL and RequestInit: a Request reads both
    const memory = async (input: RequestInfo | URL, init?: RequestInit): Promise<Response> => {
        const request = new Request(input, init);
        const body = (await request.json()) as Draft;
        const json = request.headers.get('content-type')?.startsWith('application/json') ?? false;

        return Response.json(json ? { id: 1, ...body } : { error: 'not JSON' }, { status: 201 });
    };
    const original = globalThis.fetch;
    const url = 'https://api.example.com/users';

    beforeAll(() => {
        globalThis.fetch = memory;
    });

    it('when a JSON body is sent and the created object is read', async () => {
        const ofetch = createFetch({ fetch: memory });
        const kyClient = ky.create({ fetch: memory, retry: 0 });
        const variants: Record<string, () => Promise<unknown>> = {
            fetch: async () => {
                const init = { method: 'POST', headers: { 'Content-Type': 'application/json' } };

                return (await fetch(url, { ...init, body: JSON.stringify(draft) })).json() as Promise<typeof created>;
            },
            jext: async () => (await http.post<typeof created>(url).body(draft)).data,
            ky: () => kyClient.post(url, { json: draft }).json<typeof created>(),
            ofetch: () => ofetch<typeof created>(url, { method: 'POST', body: draft }),
            axios: async () =>
                (await axios.post<typeof created>(url, draft, { adapter: 'fetch', env: { fetch: memory } })).data,
        };
        const bench = new Bench({ time: 500, iterations: 20 });

        for (const [name, run] of Object.entries(variants)) {
            bench.add(name, run);
        }

        await bench.run();
        console.info('POST, a small JSON object, the created object back');
        console.table(bench.table());

        const results = await Promise.all(Object.values(variants).map((run) => run()));

        expect(results).toEqual(results.map(() => created));
    }, 120_000);

    afterAll(() => {
        globalThis.fetch = original;
    });
});
