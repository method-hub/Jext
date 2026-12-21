import { describe, expect, it, vi } from 'vitest';
import type { Kernel } from '@Http/Contract/Kernel';
import Feed from '@Http/Delivery/Feed';
import HttpError from '@Http/Error/HttpError';

describe('Feed.read should throw the error the client builds for the status', () => {
    it('when the server answers 500', async () => {
        const failure = new HttpError('Request failed with status 500', { status: 500, response: null, data: null });
        const kernel: Kernel = {
            exchange: vi.fn(() => Promise.resolve(new Response('{"oops":true}', { status: 500 }))),
            failure: vi.fn(() => Promise.resolve(failure)),
        };

        const loop = async (): Promise<void> => {
            for await (const value of new Feed(kernel).read('https://api.example.com/logs', {})) {
                void value;
            }
        };

        await expect(loop()).rejects.toBe(failure);
    });
});
