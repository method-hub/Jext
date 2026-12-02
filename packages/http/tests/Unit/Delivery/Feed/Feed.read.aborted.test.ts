import { describe, expect, it, vi } from 'vitest';
import type { Kernel } from '@Http/Contract/Kernel';
import Feed from '@Http/Delivery/Feed';

describe('Feed.read should end without an error', () => {
    it('when the caller aborted the request before the response', async () => {
        const controller = new AbortController();

        controller.abort();
        const kernel: Kernel = {
            exchange: vi.fn(() => Promise.reject(new DOMException('aborted', 'AbortError'))),
            failure: vi.fn(),
        };
        const values: unknown[] = [];

        for await (const value of new Feed(kernel).read('https://api.example.com/logs', {
            signal: controller.signal,
        })) {
            values.push(value);
        }

        expect(values).toEqual([]);
    });
});
