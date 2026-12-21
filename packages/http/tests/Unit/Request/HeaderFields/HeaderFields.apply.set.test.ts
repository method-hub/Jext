import { describe, expect, it } from 'vitest';
import HeaderFields from '@Http/Request/HeaderFields';

describe('HeaderFields.apply should set the headers over those of the target', () => {
    it('when a header is given again', () => {
        const target = new Headers({ 'X-Trace': '1', Accept: 'text/plain' });

        const result = HeaderFields.apply(target, { 'x-trace': '2' });

        expect(result).toBe(target);
        expect([...result]).toEqual([
            ['accept', 'text/plain'],
            ['x-trace', '2'],
        ]);
    });
});
