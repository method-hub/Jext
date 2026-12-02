import { describe, expect, it } from 'vitest';
import ArrayExtensions from '@Collection/Array/ArrayExtensions';

describe('ArrayExtensions.sortBy should leave the source array unchanged', () => {
    it('when it computes the result', () => {
        const source = [1, 2];
        const original = source.slice();

        const result = ArrayExtensions.of(source).sortBy((n) => n, 'desc');

        expect(result.get()).toEqual([2, 1]);
        expect(source).toStrictEqual(original);
    });
});
