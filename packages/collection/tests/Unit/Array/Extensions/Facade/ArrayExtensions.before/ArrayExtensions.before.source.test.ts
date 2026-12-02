import { describe, expect, it } from 'vitest';
import ArrayExtensions from '@Collection/Array/ArrayExtensions';

describe('ArrayExtensions.before should leave the source array unchanged', () => {
    it('when it computes the result', () => {
        const source = [1, 2];
        const original = source.slice();

        const result = ArrayExtensions.of(source).before(2, 8, 9);

        expect(result.get()).toEqual([1, 8, 9, 2]);
        expect(source).toStrictEqual(original);
    });
});
