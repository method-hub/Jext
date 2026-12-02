import { describe, expect, it } from 'vitest';
import { drop } from '@Collection/Array/extensions';

describe('drop should return a copy of every element', () => {
    it('when the count is negative', () => {
        const array = [1, 2];

        const result = drop<number>(array, -1);

        expect(result).toEqual([1, 2]);
        expect(result).not.toBe(array);
    });
});
