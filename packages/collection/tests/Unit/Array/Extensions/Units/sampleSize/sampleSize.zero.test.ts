import { describe, expect, it } from 'vitest';
import { sampleSize } from '@Collection/Array/extensions';

describe('sampleSize should return an empty array', () => {
    it('when the count is 0', () => {
        const array = [1, 2, 3];

        const result = sampleSize<number>(array, 0);

        expect(result).toEqual([]);
    });
});
