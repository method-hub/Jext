import { describe, expect, it } from 'vitest';
import { take } from '@Collection/Array/extensions';

describe('take should return a copy of every element', () => {
    it('when the count is larger than the length', () => {
        const array = [1, 2];

        const result = take<number>(array, 5);

        expect(result).toEqual([1, 2]);
        expect(result).not.toBe(array);
    });
});
