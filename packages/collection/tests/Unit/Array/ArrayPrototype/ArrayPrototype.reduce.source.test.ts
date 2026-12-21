import { describe, expect, it } from 'vitest';
import ArrayExtensions from '@Collection/Array/ArrayExtensions';

describe('ArrayPrototype.reduce should leave the source array unchanged', () => {
    it('when the wrapper is immutable (the default)', () => {
        const source = [1, 2];

        const result = ArrayExtensions.of(source).reduce((sum, n) => sum + n);

        expect(result).toEqual(3);
        expect(source).toEqual([1, 2]);
    });
});
