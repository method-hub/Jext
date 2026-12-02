import { describe, expect, it } from 'vitest';
import { unzip } from '@Collection/Array/extensions/unzip';

describe('unzip should leave the source array unchanged', () => {
    it('when it computes the result', () => {
        const source = [[1, 2], [3]];
        const original = source.slice();

        const result = unzip(source);

        expect(result).toEqual([
            [1, 3],
            [2, void 0],
        ]);
        expect(source).toStrictEqual(original);
    });
});
