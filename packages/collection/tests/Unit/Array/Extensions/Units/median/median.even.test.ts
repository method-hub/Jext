import { describe, expect, it } from 'vitest';
import { median } from '@Collection/Array/extensions';

describe('median should return the mean of the two middle numbers', () => {
    it('when the length is even', () => {
        const array = [4, 1, 3, 2];

        const result = median(array);

        expect(result).toBe(2.5);
    });
});
