import { describe, expect, it } from 'vitest';
import { findMap } from '@Collection/Array/extensions';

describe('findMap should return a falsy result', () => {
    it('when the selector returns 0', () => {
        const array = [1];

        const result = findMap(array, () => 0);

        expect(result).toBe(0);
    });
});
