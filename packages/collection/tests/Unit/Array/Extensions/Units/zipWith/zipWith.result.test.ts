import { describe, expect, it } from 'vitest';
import { zipWith } from '@Collection/Array/extensions';

describe('zipWith should combine every row', () => {
    it('when the arrays have the same length', () => {
        const array = [1, 2];

        const result = zipWith(array, (a, b) => (a ?? 0) + (b ?? 0), [10, 20]);

        expect(result).toEqual([11, 22]);
    });
});
