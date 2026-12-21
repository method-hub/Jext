import { describe, expect, it, vi } from 'vitest';
import Pager from '@Http/Delivery/Pager';
import type { Result } from '@Http/Contract/Result';

describe('Pager.walk should end after one page', () => {
    it('when the cursor of next() always gives the same URL', async () => {
        const page = (): Promise<Result<string>> =>
            Promise.resolve({ data: 'the same page', error: null, response: new Response(null) });
        const opened = vi.fn(page);
        const pages: unknown[] = [];

        for await (const { data } of Pager.walk(opened, { next: () => '/feed?after=42' })) {
            pages.push(data);

            // Without the guard against loops the walk never ends: stop the test instead
            if (pages.length > 10) {
                break;
            }
        }

        expect(pages).toEqual(['the same page', 'the same page']);
        expect(opened.mock.calls).toEqual([[], ['/feed?after=42']]);
    });
});
