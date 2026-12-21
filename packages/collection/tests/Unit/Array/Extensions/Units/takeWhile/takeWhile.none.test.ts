import { describe, expect, it } from 'vitest';
import { takeWhile } from '@Collection/Array/extensions';

describe('takeWhile should return an empty array', () => {
    it('when the first element does not match', () => {
        const array = [5, 1];

        const result = takeWhile<number>(array, (n) => n < 3);

        expect(result).toEqual([]);
    });
});
