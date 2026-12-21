import { describe, expect, it } from 'vitest';
import { findMap } from '@Collection/Array/extensions';

describe('findMap should return void 0', () => {
    it('when the selector never returns a value', () => {
        const array = [1, 2];

        const result = findMap(array, () => void 0);

        expect(result).toBeUndefined();
    });
});
