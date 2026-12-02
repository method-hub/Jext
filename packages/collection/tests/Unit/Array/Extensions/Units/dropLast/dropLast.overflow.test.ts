import { describe, expect, it } from 'vitest';
import { dropLast } from '@Collection/Array/extensions';

describe('dropLast should return an empty array', () => {
    it('when the count is larger than the length', () => {
        const array = [1, 2];

        const result = dropLast<number>(array, 5);

        expect(result).toEqual([]);
    });
});
