import { describe, expect, it } from 'vitest';
import Pager from '@Http/Delivery/Pager';
import type { Result } from '@Http/Contract/Result';

describe('Pager.walk should stop after max pages', () => {
    it('when every page has a next one and max is 2', async () => {
        let count = 0;
        const page = (): Promise<Result<number>> => {
            count += 1;

            return Promise.resolve({ data: count, error: null, response: new Response(null) });
        };
        const pages: unknown[] = [];

        for await (const { data } of Pager.walk(page, { next: () => '/more', max: 2 })) {
            pages.push(data);
        }

        expect(pages).toEqual([1, 2]);
        expect(count).toBe(2);
    });
});
