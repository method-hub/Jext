import { describe, expect, it } from 'vitest';
import { splitAt } from '@Collection/Array/extensions';

describe('splitAt should put every element into the first part', () => {
    it('when the index is larger than the length', () => {
        const array = [1, 2];

        const result = splitAt<number>(array, 5);

        expect(result).toEqual([[1, 2], []]);
    });
});
