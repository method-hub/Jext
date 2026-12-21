import { describe, expect, it } from 'vitest';
import { takeLast } from '@Collection/Array/extensions';

describe('takeLast should return an empty array', () => {
    it('when the count is negative', () => {
        const array = [1, 2];

        const result = takeLast<number>(array, -1);

        expect(result).toEqual([]);
    });
});
