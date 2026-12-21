import { describe, expect, it } from 'vitest';
import { union } from '@Collection/Array/extensions';

describe('union should return an empty array', () => {
    it('when no arrays are given', () => {
        const result = union<number>();

        expect(result).toEqual([]);
    });
});
