import { describe, expect, it } from 'vitest';
import { unique } from '@Collection/Array/extensions/unique';

describe('unique should preserve the source when computing the result', () => {
    it('when applied to a representative array', () => {
        const source = [1, 1, 2];
        const original = source.slice();

        const result = unique(source);

        expect(result).toEqual([1, 2]);
        expect(source).toStrictEqual(original);
    });
});
