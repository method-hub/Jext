import { describe, expect, it } from 'vitest';
import ArrayExtensions from '@Collection/Array/ArrayExtensions';

describe('ArrayExtensions.sampleSize should preserve the source when computing the result', () => {
    it('when applied to a representative array', () => {
        const source = [1, 2];
        const original = source.slice();

        const result = ArrayExtensions.of(source).sampleSize(1, () => 0.75);

        expect(result.get()).toEqual([2]);
        expect(source).toStrictEqual(original);
    });
});
