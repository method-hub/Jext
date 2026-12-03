import { describe, expect, it, vi } from 'vitest';
import Pager from '@Http/Delivery/Pager';
import type { Result } from '@Http/Contract/Result';

describe('Pager.walk should follow the rel="next" link of the Link header', () => {
    it('when the first two pages link to the next one and the third does not', async () => {
        const page = (url = 'https://api.example.com/users?page=1'): Promise<Result<string>> => {
            const number = Number(new URL(url).searchParams.get('page'));
            const link = `<https://api.example.com/users?page=${number + 1}>; rel="next", <https://api.example.com/users?page=3>; rel="last"`;
            const response = new Response(null, { headers: number < 3 ? { Link: link } : {} });

            return Promise.resolve({ data: `page ${number}`, error: null, response });
        };
        const opened = vi.fn(page);
        const pages: unknown[] = [];

        for await (const { data } of Pager.walk(opened, {})) {
            pages.push(data);
        }

        expect(pages).toEqual(['page 1', 'page 2', 'page 3']);
        expect(opened.mock.calls).toEqual([
            [],
            ['https://api.example.com/users?page=2'],
            ['https://api.example.com/users?page=3'],
        ]);
    });
});
