import { describe, expect, it } from 'vitest';
import { before } from '@Collection/Array/extensions';

describe('before should return an unchanged copy', () => {
    it('when the anchor is not in the array', () => {
        const array = [1, 2];

        const result = before<number>(array, 42, 0);

        expect(result).toEqual([1, 2]);
        expect(result).not.toBe(array);
    });
});
