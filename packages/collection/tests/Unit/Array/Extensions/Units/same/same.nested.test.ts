import { describe, expect, it } from 'vitest';
import { same } from '@Collection/Array/extensions';

describe('same should return false', () => {
    it('when nested arrays are equal copies', () => {
        const array = [[1]];

        const result = same(array, [[1]]);

        expect(result).toBe(false);
    });
});
