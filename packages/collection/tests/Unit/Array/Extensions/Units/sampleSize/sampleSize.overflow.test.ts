import { describe, expect, it } from 'vitest';
import { sampleSize } from '@Collection/Array/extensions';

describe('sampleSize should return every element', () => {
    it('when the count is larger than the length', () => {
        const array = [1, 2, 3];

        const result = sampleSize<number>(array, 10, () => 0);

        expect(result).toHaveLength(3);
        expect([...result].sort()).toEqual([1, 2, 3]);
    });
});
