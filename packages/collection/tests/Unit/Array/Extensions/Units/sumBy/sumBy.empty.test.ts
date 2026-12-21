import { describe, expect, it } from 'vitest';
import { sumBy } from '@Collection/Array/extensions';

describe('sumBy should return 0', () => {
    it('when the array is empty', () => {
        const array: { price: number }[] = [];

        const result = sumBy(array, (item) => item.price);

        expect(result).toBe(0);
    });
});
