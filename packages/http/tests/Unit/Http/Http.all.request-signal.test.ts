import { describe, expect, it } from 'vitest';
import { http } from '@metapraxis/jext-http';
import { queue } from '@metapraxis/jext-http/queue';

describe('Http.all should preserve the signal of each execution of a prepared request', () => {
    it('when a prepared request runs in two groups and its caller aborts', async () => {
        const seen: AbortSignal[] = [];
        const api = http.extend({
            use: [queue],
            fetch: (_url, init) => {
                const signal = init.signal as AbortSignal;

                seen.push(signal);
                signal.throwIfAborted();

                return Promise.resolve(Response.json(1));
            },
        });
        const caller = new AbortController();
        const group = new AbortController();
        const prepared = api.get<number>('/value').signal(caller.signal);

        expect((await api.all([prepared], { signal: group.signal })).data).toEqual([1]);
        group.abort();
        expect((await api.all([prepared])).data).toEqual([1]);
        expect(caller.signal.aborted).toBe(false);
        expect(seen.map((signal) => signal.aborted)).toEqual([true, false]);

        caller.abort();
        expect((await prepared).error?.status).toBe(0);
        expect(seen.every((signal) => signal.aborted)).toBe(true);
    });
});
