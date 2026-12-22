import { describe, expect, it } from 'vitest';
import StreamInit from '@Http/Request/StreamInit';

describe('StreamInit.target should append the query to the URL', () => {
    it('when the options have a query', () => {
        const url = StreamInit.target('/events', { query: { a: '1' } });

        expect(url).toBe('/events?a=1');
    });
});
