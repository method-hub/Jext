import { describe, expect, it } from 'vitest';
import { union } from '@Collection/Array/extensions';

describe('union should return the unique values of one array', () => {
    it('when only one array is given', () => {
        const array = [1, 1, 2];

        const result = union<number>(array);

        expect(result).toEqual([1, 2]);
    });
});
