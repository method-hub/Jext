import { describe, expect, it } from 'vitest';
import ArrayExtensions from '@Collection/Array/ArrayExtensions';

describe('ArrayExtensions.unzip should leave the source array unchanged', () => {
    it('when it computes the result', () => {
        const source = [[1, 2], [3]];
        const original = source.slice();

        const result = ArrayExtensions.of(source).unzip();

        expect(result.get()).toEqual([
            [1, 3],
            [2, void 0],
        ]);
        expect(source).toStrictEqual(original);
    });
});
