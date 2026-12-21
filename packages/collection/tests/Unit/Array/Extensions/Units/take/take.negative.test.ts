import { describe, expect, it } from 'vitest';
import { take } from '@Collection/Array/extensions';

describe('take should return an empty array', () => {
    it('when the count is negative', () => {
        const array = [1, 2];

        const result = take<number>(array, -1);

        expect(result).toEqual([]);
    });
});
