import { describe, expect, it } from 'vitest';
import { diff } from '@Collection/Array/extensions';

describe('diff should return a copy', () => {
    it('when the other array is empty', () => {
        const array = [1, 2];

        const result = diff<number>(array, []);

        expect(result).toEqual([1, 2]);
        expect(result).not.toBe(array);
    });
});
