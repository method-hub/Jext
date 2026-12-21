import { describe, expect, it } from 'vitest';
import { http } from '@metapraxis/jext-http';
import { mock } from '@metapraxis/jext-http/mock';

describe('http should answer from the mock instead of the fetch of the client', () => {
    it('when the client has a fetch option too', async () => {
        let calls = 0;
        const api = http.extend({
            fetch: () => {
                calls += 1;

                return Promise.resolve(Response.json('network'));
            },
            use: [mock({ '/users': 'mocked' })],
        });

        const { data } = await api.get<string>('/users');

        expect(data).toBe('mocked');
        expect(calls).toBe(0);
    });
});
