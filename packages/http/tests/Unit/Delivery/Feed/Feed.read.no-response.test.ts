import { describe, expect, it, vi } from 'vitest';
import type { Kernel } from '@Http/Contract/Kernel';
import Feed from '@Http/Delivery/Feed';

describe('Feed.read should throw an HttpError with status 0 and the cause', () => {
    it('when the request gets no response', async () => {
        const cause = new TypeError('fetch failed');
        const kernel: Kernel = { exchange: vi.fn(() => Promise.reject(cause)), failure: vi.fn() };

        const loop = async (): Promise<void> => {
            for await (const value of new Feed(kernel).read('https://api.example.com/logs', {})) {
                void value;
            }
        };

        await expect(loop()).rejects.toMatchObject({
            name: 'HttpError',
            message: 'The request got no response',
            status: 0,
            cause,
        });
    });
});
