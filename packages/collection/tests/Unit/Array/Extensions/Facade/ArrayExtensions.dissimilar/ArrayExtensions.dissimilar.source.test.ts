import { describe, expect, it } from 'vitest';
import ArrayExtensions from '@Collection/Array/ArrayExtensions';

describe('ArrayExtensions.dissimilar should leave the source array unchanged', () => {
    it('when it computes the result', () => {
        const source = [1, 1, 2];
        const original = source.slice();

        const result = ArrayExtensions.of(source).dissimilar();

        expect(result.get()).toEqual([1, 2]);
        expect(source).toStrictEqual(original);
    });
});
