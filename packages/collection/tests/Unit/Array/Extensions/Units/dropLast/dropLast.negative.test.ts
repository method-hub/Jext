import { describe, expect, it } from 'vitest';
import { dropLast } from '@Collection/Array/extensions';

describe('dropLast should return a copy of every element', () => {
    it('when the count is negative', () => {
        const array = [1, 2];

        const result = dropLast<number>(array, -1);

        expect(result).toEqual([1, 2]);
    });
});
