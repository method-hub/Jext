import { describe, expect, it } from 'vitest';
import { sampleSize } from '@Collection/Array/extensions/sampleSize';

describe('sampleSize should preserve the source when computing the result', () => {
    it('when applied to a representative array', () => {
        const source = [1, 2];
        const original = source.slice();

        const result = sampleSize(source, 1, () => 0.75);

        expect(result).toEqual([2]);
        expect(source).toStrictEqual(original);
    });
});
