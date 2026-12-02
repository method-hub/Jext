import { describe, expect, it } from 'vitest';
import { distinctBy } from '@Collection/Array/extensions';

describe('distinctBy should return an empty array', () => {
    it('when the array is empty', () => {
        const array: number[] = [];

        const result = distinctBy(array, (item) => item);

        expect(result).toEqual([]);
    });
});
