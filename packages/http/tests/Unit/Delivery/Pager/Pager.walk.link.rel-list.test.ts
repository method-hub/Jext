import { describe, expect, it } from 'vitest';
import Pager from '@Http/Delivery/Pager';
import type { Result } from '@Http/Contract/Result';

describe('Pager.walk should find next in a list of relations', () => {
    it('when the link has rel="next last" in another case', async () => {
        const urls: string[] = [];
        const page = (url?: string): Promise<Result<string>> => {
            urls.push(url ?? 'first');
            const headers: HeadersInit = url ? {} : { Link: '</users?page=2>; REL="Next Last"' };

            return Promise.resolve({ data: 'page', error: null, response: new Response(null, { headers }) });
        };

        for await (const _result of Pager.walk(page, {})) {
            // read every page
        }

        expect(urls).toEqual(['first', '/users?page=2']);
    });
});
