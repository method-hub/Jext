import { describe, expect, expectTypeOf, it } from 'vitest';
import ArrayExtensions from '@Collection/Array/ArrayExtensions';

describe('ArrayExtensions.zip should retain the types of independent columns', () => {
    it('when input arrays have different lengths and element types', () => {
        const result = ArrayExtensions.of([1, 2]).zip(['a']).get();

        expectTypeOf(result).toEqualTypeOf<[number | undefined, 'a' | undefined][]>();
        expect(result).toEqual([
            [1, 'a'],
            [2, void 0],
        ]);
    });
});
