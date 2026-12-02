import { describe, expect, it } from 'vitest';
import ArrayExtensions from '@Collection/Array/ArrayExtensions';

describe('ArrayExtensions.repetitive should preserve the source when computing the result', () => {
    it('when applied to a representative array', () => {
        const source = [1, 2, 2, 1];
        const original = source.slice();

        const result = ArrayExtensions.of(source).repetitive();

        expect(result.get()).toEqual([2, 1]);
        expect(source).toStrictEqual(original);
    });
});
