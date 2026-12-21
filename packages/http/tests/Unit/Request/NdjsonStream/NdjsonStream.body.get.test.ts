import { beforeEach, describe, expect, it, vi, type Mock } from 'vitest';
import type Feed from '@Http/Delivery/Feed';
import NdjsonStream from '@Http/Request/NdjsonStream';

describe('NdjsonStream should reject the first value with an HttpError with status 0', () => {
    let read: Mock<(url: string, init: RequestInit) => AsyncIterable<unknown>>;

    beforeEach(() => {
        read = vi.fn<(url: string, init: RequestInit) => AsyncIterable<unknown>>(async function* () {
            yield await Promise.resolve({ id: 1 });
        });
    });

    it('when a GET stream has a body', async () => {
        const lines = new NdjsonStream({ read } as unknown as Feed, 'https://api.example.com/logs')
            .method('GET')
            .body({ a: 1 });

        const next = lines[Symbol.asyncIterator]().next();

        await expect(next).rejects.toMatchObject({
            name: 'HttpError',
            status: 0,
            message: 'The request could not be built',
        });
        expect(read).not.toHaveBeenCalled();
    });
});
