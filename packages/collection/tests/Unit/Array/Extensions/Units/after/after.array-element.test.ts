import { describe, expect, it } from 'vitest';
import { after } from '@Collection/Array/extensions';

describe('after should insert an array as one element', () => {
    it('when an item is an array', () => {
        const array: (number | number[])[] = [1, 3];

        const result = after<number | number[]>(array, 1, [2]);

        expect(result).toEqual([1, [2], 3]);
    });
});
