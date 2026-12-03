import { describe, expect, it, vi } from 'vitest';
import Pager from '@Http/Delivery/Pager';
import HttpError from '@Http/Error/HttpError';
import type { Result } from '@Http/Contract/Result';

describe('Pager.walk should give the error of a failed page and stop', () => {
    it('when the second page answers 500', async () => {
        const error = new HttpError('500 Internal Server Error', { status: 500, response: null, data: null });
        const page = vi.fn((url?: string): Promise<Result<string>> =>
            Promise.resolve(url ? { data: null, error } : { data: 'page 1', error: null, response: new Response(null) })
        );
        const results: Array<Result<string>> = [];

        for await (const result of Pager.walk(page, { next: () => '/users?page=2' })) {
            results.push(result);
        }

        expect(results.map((result) => result.error)).toEqual([null, error]);
        expect(page).toHaveBeenCalledTimes(2);
    });
});
