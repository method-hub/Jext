import { describe, expect, it } from 'vitest';
import ArrayExtensions from '@Collection/Array/ArrayExtensions';

describe('Pipeline.assert should return the same wrapper', () => {
    it('when the check passes', () => {
        const sut = ArrayExtensions.of([1]);

        const result = sut.assert((list) => list.length > 0, 'No ids');

        expect(result).toBe(sut);
    });
});
