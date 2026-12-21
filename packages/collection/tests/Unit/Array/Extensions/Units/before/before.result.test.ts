import { describe, expect, it } from 'vitest';
import { before } from '@Collection/Array/extensions';

describe('before should insert the elements before the anchor', () => {
    it('when the anchor is in the array', () => {
        const array = [1, 3];

        const result = before<number>(array, 3, 2);

        expect(result).toEqual([1, 2, 3]);
    });
});
