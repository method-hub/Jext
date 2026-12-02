import { describe, expect, it } from 'vitest';
import { groupBy } from '@Collection/Array/extensions';

describe('groupBy should return an empty map', () => {
    it('when the array is empty', () => {
        const array: string[] = [];

        const result = groupBy(array, (word) => word.length);

        expect(result.size).toBe(0);
    });
});
