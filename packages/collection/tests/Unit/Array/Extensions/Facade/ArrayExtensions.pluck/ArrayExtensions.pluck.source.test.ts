import { describe, expect, it } from 'vitest';
import ArrayExtensions from '@Collection/Array/ArrayExtensions';

describe('ArrayExtensions.pluck should leave the source array unchanged', () => {
    it('when it computes the result', () => {
        const source = [{ id: 1 }, { id: 2 }];
        const original = source.slice();

        const result = ArrayExtensions.of(source).pluck('id');

        expect(result.get()).toEqual([1, 2]);
        expect(source).toStrictEqual(original);
    });
});
