import { describe, expect, it } from 'vitest';
import ArrayExtensions from '@Collection/Array/ArrayExtensions';

describe('ArrayExtensions.partition should leave the source array unchanged', () => {
    it('when it computes the result', () => {
        const source = [1, 2];
        const original = source.slice();

        const result = ArrayExtensions.of(source).partition((n) => n === 1);

        expect(result.map((part) => part.get())).toEqual([[1], [2]]);
        expect(source).toStrictEqual(original);
    });
});
