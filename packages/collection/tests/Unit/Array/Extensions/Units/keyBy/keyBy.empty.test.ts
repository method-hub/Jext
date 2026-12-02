import { describe, expect, it } from 'vitest';
import { keyBy } from '@Collection/Array/extensions';

describe('keyBy should return an empty map', () => {
    it('when the array is empty', () => {
        const array: { id: number }[] = [];

        const result = keyBy(array, 'id');

        expect(result.size).toBe(0);
    });
});
