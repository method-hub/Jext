import { describe, expect, it } from 'vitest';
import { tallyBy } from '@Collection/Array/extensions';

describe('tallyBy should return an empty map', () => {
    it('when the array is empty', () => {
        const array: string[] = [];

        const result = tallyBy(array, (word) => word.length);

        expect(result.size).toBe(0);
    });
});
