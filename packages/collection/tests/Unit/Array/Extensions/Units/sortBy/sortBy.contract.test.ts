import { describe, expect, it } from 'vitest';
import { sortBy } from '@Collection/Array/extensions/sortBy';

describe('sortBy should preserve the source when computing the result', () => {
    it('when applied to a representative array', () => {
        const source = [1, 2];
        const original = source.slice();

        const result = sortBy(source, (n) => n, 'desc');

        expect(result).toEqual([2, 1]);
        expect(source).toStrictEqual(original);
    });
});
