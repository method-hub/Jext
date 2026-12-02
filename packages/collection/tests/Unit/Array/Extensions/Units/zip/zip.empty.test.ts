import { describe, expect, it } from 'vitest';
import { zip } from '@Collection/Array/extensions';

describe('zip should return an empty array', () => {
    it('when every array is empty', () => {
        const array: number[] = [];

        const result = zip(array, []);

        expect(result).toEqual([]);
    });
});
