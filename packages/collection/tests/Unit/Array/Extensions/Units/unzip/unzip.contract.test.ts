import { describe, expect, it } from 'vitest';
import { unzip } from '@Collection/Array/extensions/unzip';

describe('unzip should preserve the source when computing the result', () => {
    it('when applied to a representative array', () => {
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
