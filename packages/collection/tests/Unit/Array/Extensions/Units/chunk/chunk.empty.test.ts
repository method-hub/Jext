import { describe, expect, it } from 'vitest';
import { chunk } from '@Collection/Array/extensions';

describe('chunk should return no chunks', () => {
    it('when the array is empty', () => {
        const array: number[] = [];

        const result = chunk<number>(array, 2);

        expect(result).toEqual([]);
    });
});
