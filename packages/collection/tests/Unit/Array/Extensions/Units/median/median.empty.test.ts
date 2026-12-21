import { describe, expect, it } from 'vitest';
import { median } from '@Collection/Array/extensions';

describe('median should return 0', () => {
    it('when the array is empty', () => {
        const array: number[] = [];

        const result = median(array);

        expect(result).toBe(0);
    });
});
