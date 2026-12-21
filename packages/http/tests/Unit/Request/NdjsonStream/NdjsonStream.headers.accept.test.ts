import { beforeEach, describe, expect, it, vi, type Mock } from 'vitest';
import type Feed from '@Http/Delivery/Feed';
import NdjsonStream from '@Http/Request/NdjsonStream';

describe('NdjsonStream should ask for NDJSON with a GET', () => {
    let read: Mock<(url: string, init: RequestInit) => AsyncIterable<unknown>>;

    beforeEach(() => {
        read = vi.fn<(url: string, init: RequestInit) => AsyncIterable<unknown>>(async function* () {
            yield await Promise.resolve({ id: 1 });
        });
    });

    it('when the stream has no headers and no body', async () => {
        const lines = new NdjsonStream({ read } as unknown as Feed, 'https://api.example.com/logs').query({
            level: 'error',
        });

        for await (const line of lines) {
            void line;
        }

        const [[url, init]] = read.mock.calls;

        expect(url).toBe('https://api.example.com/logs?level=error');
        expect(init.method).toBe('GET');
        expect(new Headers(init.headers).get('Accept')).toBe('application/x-ndjson');
    });
});
