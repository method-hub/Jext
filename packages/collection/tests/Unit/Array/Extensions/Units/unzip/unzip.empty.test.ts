import { describe, expect, it } from 'vitest';
import { unzip } from '@Collection/Array/extensions';

describe('unzip should return an empty array', () => {
    it('when the array is empty', () => {
        const array: number[][] = [];

        const result = unzip(array);

        expect(result).toEqual([]);
    });
});
