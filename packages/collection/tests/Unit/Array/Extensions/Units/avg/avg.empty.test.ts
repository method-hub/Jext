import { describe, expect, it } from 'vitest';
import { avg } from '@Collection/Array/extensions';

describe('avg should return 0', () => {
    it('when the array is empty', () => {
        const array: number[] = [];

        const result = avg(array);

        expect(result).toBe(0);
    });
});
