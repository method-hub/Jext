import { describe, expect, it } from 'vitest';
import StreamInit from '@Http/Request/StreamInit';

describe('StreamInit.target should return the URL as it is', () => {
    it('when the options have no query', () => {
        const url = StreamInit.target('/events', {});

        expect(url).toBe('/events');
    });
});
