import { describe, expectTypeOf, it } from 'vitest';
import { http, type Result } from '@metapraxis/jext-http';
import { paginate } from '@metapraxis/jext-http/paginate';

describe('Http.extend should add paginate() to the requests only with the paginate plugin', () => {
    it('when the plugin is installed and the core has none', () => {
        const api = http.extend({ use: [paginate] });

        const pages = api
            .get<string[]>('/users')
            .paginate({ next: (users) => (users.length ? '/more' : null), max: 2 });

        expectTypeOf(pages).toEqualTypeOf<AsyncIterable<Result<string[], unknown>>>();
        expectTypeOf(http.get('/users')).not.toHaveProperty('paginate');
    });
});
