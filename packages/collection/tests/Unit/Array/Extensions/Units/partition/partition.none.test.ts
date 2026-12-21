import { describe, expect, it } from 'vitest';
import { partition } from '@Collection/Array/extensions';

describe('partition should put every element into the second part', () => {
    it('when no element matches', () => {
        const array = [1, 3];

        const result = partition<number>(array, (n) => n % 2 === 0);

        expect(result).toEqual([[], [1, 3]]);
    });
});
