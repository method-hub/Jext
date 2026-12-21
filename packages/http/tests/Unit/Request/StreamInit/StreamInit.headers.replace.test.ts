import { describe, expect, it } from 'vitest';
import StreamInit from '@Http/Request/StreamInit';

describe('StreamInit.headers should replace a header set again', () => {
    it('when the added headers repeat a name of the current ones', () => {
        const merged = StreamInit.headers({ Accept: 'text/plain', 'X-Keep': '1' }, { accept: 'application/json' });

        expect(merged.get('Accept')).toBe('application/json');
        expect(merged.get('X-Keep')).toBe('1');
    });
});
