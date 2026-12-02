import { describe, expect, it } from 'vitest';
import { sum } from '@Collection/Array/extensions';

describe('sum should return 0', () => {
    it('when the array is empty', () => {
        const array: number[] = [];

        const result = sum(array);

        expect(result).toBe(0);
    });
});
