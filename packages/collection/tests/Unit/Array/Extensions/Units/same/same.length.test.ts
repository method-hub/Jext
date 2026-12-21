import { describe, expect, it } from 'vitest';
import { same } from '@Collection/Array/extensions';

describe('same should return false', () => {
    it('when the arrays have different lengths', () => {
        const array = [1];

        const result = same(array, [1, 2]);

        expect(result).toBe(false);
    });
});
