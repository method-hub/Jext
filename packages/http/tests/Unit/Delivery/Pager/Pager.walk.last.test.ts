import { describe, expect, it, vi } from 'vitest';
import Pager from '@Http/Delivery/Pager';
import type { Result } from '@Http/Contract/Result';

describe('Pager.walk should give one page', () => {
    it.each([
        ['there is no Link header', {}],
        ['the Link header has no next', { Link: '<https://api.example.com/users?page=1>; rel="first"' }],
    ])('when %s', async (_case, headers: HeadersInit) => {
        const page = vi.fn((): Promise<Result<string>> =>
            Promise.resolve({ data: 'page', error: null, response: new Response(null, { headers }) })
        );
        const pages: unknown[] = [];

        for await (const { data } of Pager.walk(page, {})) {
            pages.push(data);
        }

        expect(pages).toEqual(['page']);
        expect(page).toHaveBeenCalledTimes(1);
    });
});
