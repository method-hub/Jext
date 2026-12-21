import { describe, expectTypeOf, it } from 'vitest';
import { http, type FetchInit } from '@metapraxis/jext-http';

declare module '@metapraxis/jext-http' {
    interface ExtraRequestInit {
        /** A field a runtime adds to fetch, like `dispatcher` of Node. */
        testDispatcher?: { name: string };
    }
}

describe('FetchInit should accept the fields an app declares in ExtraRequestInit', () => {
    it('when ExtraRequestInit is augmented', () => {
        const request = http.get<string>('/users').init({ testDispatcher: { name: 'pool' }, credentials: 'include' });

        expectTypeOf<FetchInit>().toHaveProperty('testDispatcher').toEqualTypeOf<{ name: string } | undefined>();
        expectTypeOf(request).not.toBeAny();
    });
});
