import { describe, expect, it } from 'vitest';
import ArrayExtensions from '@Collection/Array/ArrayExtensions';

describe('ArrayExtensions.repetitive should leave the source array unchanged', () => {
    it('when it computes the result', () => {
        const source = [1, 2, 2, 1];
        const original = source.slice();

        const result = ArrayExtensions.of(source).repetitive();

        expect(result.get()).toEqual([2, 1]);
        expect(source).toStrictEqual(original);
    });
});
