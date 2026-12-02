import { describe, expect, it } from 'vitest';
import { zip } from '@Collection/Array/extensions';

describe('zip should wrap every element into a row', () => {
    it('when no other array is given', () => {
        const array = [1, 2];

        const result = zip(array);

        expect(result).toEqual([[1], [2]]);
    });
});
