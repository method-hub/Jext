import { describe, expect, it } from 'vitest';
import { splitAt } from '@Collection/Array/extensions';

describe('splitAt should count a negative index from the end', () => {
    it('when the index is negative', () => {
        const array = [1, 2, 3];

        const result = splitAt<number>(array, -1);

        expect(result).toEqual([[1, 2], [3]]);
    });
});
