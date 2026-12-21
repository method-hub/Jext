import { describe, expect, it, vi } from 'vitest';
import Pager from '@Http/Delivery/Pager';
import type { Result } from '@Http/Contract/Result';

describe('Pager.walk should end before a page it has already read', () => {
    it('when page 3 links back to page 2', async () => {
        const page = (url = 'https://api.example.com/feed?page=1'): Promise<Result<string>> => {
            const number = Number(new URL(url).searchParams.get('page'));
            const nextPage = number === 3 ? 2 : number + 1;
            const link = `<https://api.example.com/feed?page=${nextPage}>; rel="next"`;
            const response = new Response(null, { headers: { Link: link } });

            return Promise.resolve({ data: `page ${number}`, error: null, response });
        };
        const opened = vi.fn(page);
        const pages: unknown[] = [];

        for await (const { data } of Pager.walk(opened, {})) {
            pages.push(data);

            // Without the guard against loops the walk never ends: stop the test instead
            if (pages.length > 10) {
                break;
            }
        }

        expect(pages).toEqual(['page 1', 'page 2', 'page 3']);
        expect(opened).toHaveBeenCalledTimes(3);
    });
});
