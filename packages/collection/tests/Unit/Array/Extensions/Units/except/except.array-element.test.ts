import { describe, expect, it } from 'vitest';
import { except } from '@Collection/Array/extensions';

describe('except should drop an array argument as one value', () => {
    it('when an item is an array', () => {
        const pair = [1];
        const array: (number | number[])[] = [pair, 1];

        const result = except<number | number[]>(array, pair);

        expect(result).toEqual([1]);
    });
});
