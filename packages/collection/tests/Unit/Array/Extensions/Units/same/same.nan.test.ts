import { describe, expect, it } from 'vitest';
import { same } from '@Collection/Array/extensions';

describe('same should return true', () => {
    it('when both arrays hold NaN at the same position', () => {
        const array = [1, NaN];

        const result = same(array, [1, NaN]);

        expect(result).toBe(true);
    });
});
