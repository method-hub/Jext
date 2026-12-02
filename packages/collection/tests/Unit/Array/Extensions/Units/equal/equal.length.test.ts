import { describe, expect, it } from 'vitest';
import { equal } from '@Collection/Array/extensions';

describe('equal should return false', () => {
    it('when the arrays have different lengths', () => {
        const array = [1, 2];

        const result = equal(array, [1, 2, 3]);

        expect(result).toBe(false);
    });
});
