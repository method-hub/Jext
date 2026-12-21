import { describe, expect, it } from 'vitest';
import { except } from '@Collection/Array/extensions';

describe('except should return a copy', () => {
    it('when no items are given', () => {
        const array = [1, 2];

        const result = except<number>(array);

        expect(result).toEqual([1, 2]);
        expect(result).not.toBe(array);
    });
});
