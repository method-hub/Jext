import { describe, expect, it } from 'vitest';
import { compact } from '@Collection/Array/extensions';

describe('compact should return an empty array', () => {
    it('when the array is empty', () => {
        const array: number[] = [];

        const result = compact(array);

        expect(result).toEqual([]);
    });
});
