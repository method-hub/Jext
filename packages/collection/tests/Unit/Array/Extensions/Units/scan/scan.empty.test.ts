import { describe, expect, it } from 'vitest';
import { scan } from '@Collection/Array/extensions';

describe('scan should return an empty array', () => {
    it('when the array is empty', () => {
        const array: number[] = [];

        const result = scan(array, (total: number, n) => total + n, 0);

        expect(result).toEqual([]);
    });
});
