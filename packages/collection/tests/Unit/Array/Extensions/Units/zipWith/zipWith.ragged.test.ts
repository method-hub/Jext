import { describe, expect, it } from 'vitest';
import { zipWith } from '@Collection/Array/extensions';

describe('zipWith should pass void 0 for a missing position', () => {
    it('when the other array is shorter', () => {
        const array = [1, 2];

        const result = zipWith(array, (a, b) => [a, b], [10]);

        expect(result).toEqual([
            [1, 10],
            [2, void 0],
        ]);
    });
});
