import { describe, expect, it } from 'vitest';
import { unique } from '@Collection/Array/extensions/unique';

describe('unique should leave the source array unchanged', () => {
    it('when it computes the result', () => {
        const source = [1, 1, 2];
        const original = source.slice();

        const result = unique(source);

        expect(result).toEqual([1, 2]);
        expect(source).toStrictEqual(original);
    });
});
