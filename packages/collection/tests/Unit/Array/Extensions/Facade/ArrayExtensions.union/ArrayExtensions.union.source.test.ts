import { describe, expect, it } from 'vitest';
import ArrayExtensions from '@Collection/Array/ArrayExtensions';

describe('ArrayExtensions.union should leave the source array unchanged', () => {
    it('when it computes the result', () => {
        const source = [1, 2];
        const original = source.slice();

        const result = ArrayExtensions.of(source).union([2, 3]);

        expect(result.get()).toEqual([1, 2, 3]);
        expect(source).toStrictEqual(original);
    });
});
