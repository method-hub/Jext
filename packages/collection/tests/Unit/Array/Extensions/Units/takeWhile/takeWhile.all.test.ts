import { describe, expect, it } from 'vitest';
import { takeWhile } from '@Collection/Array/extensions';

describe('takeWhile should return every element', () => {
    it('when every element matches', () => {
        const array = [1, 2];

        const result = takeWhile<number>(array, (n) => n < 3);

        expect(result).toEqual([1, 2]);
    });
});
