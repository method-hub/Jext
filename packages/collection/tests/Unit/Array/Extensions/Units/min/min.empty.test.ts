import { describe, expect, it } from 'vitest';
import { min } from '@Collection/Array/extensions';

describe('min should return Infinity', () => {
    it('when the array is empty', () => {
        const array: number[] = [];

        const result = min(array);

        expect(result).toBe(Infinity);
    });
});
