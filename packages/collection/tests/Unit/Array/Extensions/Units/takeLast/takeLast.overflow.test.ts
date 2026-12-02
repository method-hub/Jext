import { describe, expect, it } from 'vitest';
import { takeLast } from '@Collection/Array/extensions';

describe('takeLast should return a copy of every element', () => {
    it('when the count is larger than the length', () => {
        const array = [1, 2];

        const result = takeLast<number>(array, 5);

        expect(result).toEqual([1, 2]);
    });
});
