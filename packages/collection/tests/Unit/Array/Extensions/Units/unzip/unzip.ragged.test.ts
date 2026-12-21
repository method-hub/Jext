import { describe, expect, it } from 'vitest';
import { unzip } from '@Collection/Array/extensions';

describe('unzip should fill missing positions with void 0', () => {
    it('when the rows have different lengths', () => {
        const array: (number | string)[][] = [[1, 'a'], [2]];

        const result = unzip(array);

        expect(result).toEqual([
            [1, 2],
            ['a', void 0],
        ]);
    });
});
