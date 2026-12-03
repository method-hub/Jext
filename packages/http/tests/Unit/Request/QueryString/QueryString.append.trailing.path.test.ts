import { describe, expect, it } from 'vitest';
import QueryString from '@Http/Request/QueryString';

describe('QueryString.append should start the query with ?', () => {
    it('when the path ends with & and the URL has no query yet', () => {
        const url = '/api/items&';

        const result = QueryString.append(url, { page: 1 });

        expect(result).toBe('/api/items&?page=1');
    });
});
