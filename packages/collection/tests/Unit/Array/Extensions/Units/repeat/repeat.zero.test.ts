import { describe, expect, it } from 'vitest';
import { repeat } from '@Collection/Array/extensions';

describe('repeat should return an empty array', () => {
    it('when the count is 0', () => {
        const array = [1, 2];

        const result = repeat(array, 0);

        expect(result).toEqual([]);
    });
});
