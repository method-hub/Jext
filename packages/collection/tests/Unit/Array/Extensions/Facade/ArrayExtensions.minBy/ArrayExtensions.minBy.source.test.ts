import { describe, expect, it } from 'vitest';
import ArrayExtensions from '@Collection/Array/ArrayExtensions';

describe('ArrayExtensions.minBy should leave the source array unchanged', () => {
    it('when it computes the result', () => {
        const source = [1, 2];
        const original = source.slice();

        const result = ArrayExtensions.of(source).minBy((n) => -n);

        expect(result).toEqual(2);
        expect(source).toStrictEqual(original);
    });
});
