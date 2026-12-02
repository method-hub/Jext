import { describe, expect, it } from 'vitest';
import { sampleSize } from '@Collection/Array/extensions/sampleSize';

describe('sampleSize should leave the source array unchanged', () => {
    it('when it computes the result', () => {
        const source = [1, 2];
        const original = source.slice();

        const result = sampleSize(source, 1, () => 0.75);

        expect(result).toEqual([2]);
        expect(source).toStrictEqual(original);
    });
});
