import { describe, expect, it } from 'vitest';
import { partition } from '@Collection/Array/extensions';

describe('partition should return two empty parts', () => {
    it('when the array is empty', () => {
        const array: number[] = [];

        const result = partition<number>(array, (n) => n > 0);

        expect(result).toEqual([[], []]);
    });
});
