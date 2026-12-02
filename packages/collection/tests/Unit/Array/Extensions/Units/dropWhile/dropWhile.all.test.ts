import { describe, expect, it } from 'vitest';
import { dropWhile } from '@Collection/Array/extensions';

describe('dropWhile should return an empty array', () => {
    it('when every element matches', () => {
        const array = [1, 2];

        const result = dropWhile<number>(array, (n) => n < 3);

        expect(result).toEqual([]);
    });
});
