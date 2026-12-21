import { describe, expect, it } from 'vitest';
import { max } from '@Collection/Array/extensions';

describe('max should return the largest negative number', () => {
    it('when every number is negative', () => {
        const array = [-3, -1, -2];

        const result = max(array);

        expect(result).toBe(-1);
    });
});
