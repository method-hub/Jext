import { describe, expect, it } from 'vitest';
import { max } from '@Collection/Array/extensions';

describe('max should return -Infinity', () => {
    it('when the array is empty', () => {
        const array: number[] = [];

        const result = max(array);

        expect(result).toBe(-Infinity);
    });
});
