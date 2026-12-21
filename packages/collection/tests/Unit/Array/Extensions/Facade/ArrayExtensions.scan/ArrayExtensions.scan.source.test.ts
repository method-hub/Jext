import { describe, expect, it } from 'vitest';
import ArrayExtensions from '@Collection/Array/ArrayExtensions';

describe('ArrayExtensions.scan should leave the source array unchanged', () => {
    it('when it computes the result', () => {
        const source = [1, 2];
        const original = source.slice();

        const result = ArrayExtensions.of(source).scan((sum, n) => sum + n, 0);

        expect(result.get()).toEqual([1, 3]);
        expect(source).toStrictEqual(original);
    });
});
