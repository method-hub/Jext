import { describe, expect, it, vi } from 'vitest';
import Pager from '@Http/Delivery/Pager';
import type { Result } from '@Http/Contract/Result';

describe('Pager.walk should resolve a relative next URL against the URL of the page', () => {
    it('when the response has a URL', async () => {
        const first = new Response(null, { headers: { Link: '<?page=2>; rel="next"' } });

        Object.defineProperty(first, 'url', { value: 'https://api.example.com/users?page=1' });

        const page = vi.fn((url?: string): Promise<Result<string>> =>
            Promise.resolve({ data: 'page', error: null, response: url ? new Response(null) : first })
        );

        for await (const _result of Pager.walk(page, {})) {
            // read every page
        }

        expect(page).toHaveBeenLastCalledWith('https://api.example.com/users?page=2');
    });
});
