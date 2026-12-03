import { describe, expect, it } from 'vitest';
import Pager from '@Http/Delivery/Pager';
import type { Result } from '@Http/Contract/Result';

/** A page of a feed with a cursor in the body. */
interface Feed {
    items: number[];
    after: string | null;
}

describe('Pager.walk should ask next for the URL of the next page', () => {
    it('when the body holds a cursor', async () => {
        const feeds: Record<string, Feed> = {
            first: { items: [1, 2], after: 'b' },
            '/feed?after=b': { items: [3], after: null },
        };
        const page = (url = 'first'): Promise<Result<Feed>> =>
            Promise.resolve({ data: feeds[url], error: null, response: new Response(null) });
        const items: number[] = [];

        for await (const { data } of Pager.walk(page, { next: (feed) => feed.after && `/feed?after=${feed.after}` })) {
            items.push(...(data?.items ?? []));
        }

        expect(items).toEqual([1, 2, 3]);
    });
});
