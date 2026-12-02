import { describe, expect, it } from 'vitest';
import { sampleSize } from '@Collection/Array/extensions';

describe('sampleSize should pick every position at most once', () => {
    it('when the random numbers repeat', () => {
        const array = [1, 2, 3, 4];

        const result = sampleSize<number>(array, 4, () => 0.5);

        expect(new Set(result).size).toBe(4);
    });
});
