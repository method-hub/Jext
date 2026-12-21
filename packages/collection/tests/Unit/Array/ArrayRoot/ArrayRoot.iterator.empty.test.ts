import { describe, expect, it } from 'vitest';
import ArrayExtensions from '@Collection/Array/ArrayExtensions';

describe('ArrayRoot[Symbol.iterator] should give nothing', () => {
    it('when the array is empty', () => {
        const sut = ArrayExtensions.of<number>([]);

        const result = [...sut];

        expect(result).toEqual([]);
    });
});
