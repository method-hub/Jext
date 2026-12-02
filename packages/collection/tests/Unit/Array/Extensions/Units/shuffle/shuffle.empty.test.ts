import { describe, expect, it } from 'vitest';
import { shuffle } from '@Collection/Array/extensions';

describe('shuffle should return an empty array', () => {
    it('when the array is empty', () => {
        const array: number[] = [];

        const result = shuffle(array, () => 0);

        expect(result).toEqual([]);
    });
});
