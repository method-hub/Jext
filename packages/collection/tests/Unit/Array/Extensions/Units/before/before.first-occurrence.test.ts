import { describe, expect, it } from 'vitest';
import { before } from '@Collection/Array/extensions';

describe('before should insert before the first equal element', () => {
    it('when the anchor occurs twice', () => {
        const array = [1, 3, 3];

        const result = before<number>(array, 3, 2);

        expect(result).toEqual([1, 2, 3, 3]);
    });
});
