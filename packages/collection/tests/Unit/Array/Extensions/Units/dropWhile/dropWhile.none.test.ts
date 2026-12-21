import { describe, expect, it } from 'vitest';
import { dropWhile } from '@Collection/Array/extensions';

describe('dropWhile should return every element', () => {
    it('when the first element does not match', () => {
        const array = [5, 1];

        const result = dropWhile<number>(array, (n) => n < 3);

        expect(result).toEqual([5, 1]);
    });
});
