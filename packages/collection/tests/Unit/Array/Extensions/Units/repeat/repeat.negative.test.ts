import { describe, expect, it } from 'vitest';
import { repeat } from '@Collection/Array/extensions';

describe('repeat should return an empty array', () => {
    it('when the count is negative', () => {
        const array = [1, 2];

        const result = repeat(array, -1);

        expect(result).toEqual([]);
    });
});
