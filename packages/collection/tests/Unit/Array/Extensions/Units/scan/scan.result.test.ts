import { describe, expect, it } from 'vitest';
import { scan } from '@Collection/Array/extensions';

describe('scan should return every accumulator', () => {
    it('when the array has elements', () => {
        const array = [1, 2, 3];

        const result = scan(array, (total: number, n) => total + n, 0);

        expect(result).toEqual([1, 3, 6]);
    });
});
