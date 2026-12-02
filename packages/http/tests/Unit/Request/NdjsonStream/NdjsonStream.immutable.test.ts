import { beforeEach, describe, expect, it, vi, type Mock } from 'vitest';
import type Feed from '@Http/Delivery/Feed';
import NdjsonStream from '@Http/Request/NdjsonStream';

describe('NdjsonStream should leave the stream it was called on as it was', () => {
    let read: Mock<(url: string, init: RequestInit) => AsyncIterable<unknown>>;

    beforeEach(() => {
        read = vi.fn<(url: string, init: RequestInit) => AsyncIterable<unknown>>(async function* () {
            yield await Promise.resolve({ id: 1 });
        });
    });

    it('when a chain method makes a new stream with headers, a body and a method', async () => {
        const base = new NdjsonStream({ read } as unknown as Feed, 'https://api.example.com/export');

        base.headers({ 'X-Trace': 'abc' }).body({ from: 1 }).method('POST');

        for await (const line of base) {
            void line;
        }

        const [[, init]] = read.mock.calls;

        expect(init.method).toBe('GET');
        expect(init.body).toBeNull();
        expect(new Headers(init.headers).has('X-Trace')).toBe(false);
    });
});
