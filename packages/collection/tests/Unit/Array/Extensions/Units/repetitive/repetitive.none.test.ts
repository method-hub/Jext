import { describe, expect, it } from 'vitest';
import { repetitive } from '@Collection/Array/extensions';

describe('repetitive should return an empty array', () => {
    it('when every value is unique', () => {
        const array = [1, 2, 3];

        const result = repetitive(array);

        expect(result).toEqual([]);
    });
});
