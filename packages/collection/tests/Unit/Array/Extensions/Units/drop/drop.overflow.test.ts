import { describe, expect, it } from 'vitest';
import { drop } from '@Collection/Array/extensions';

describe('drop should return an empty array', () => {
    it('when the count is larger than the length', () => {
        const array = [1, 2];

        const result = drop<number>(array, 5);

        expect(result).toEqual([]);
    });
});
