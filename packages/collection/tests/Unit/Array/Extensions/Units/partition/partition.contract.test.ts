import { describe, expect, it } from 'vitest';
import { partition } from '@Collection/Array/extensions/partition';

describe('partition should preserve the source when computing the result', () => {
    it('when applied to a representative array', () => {
        const source = [1, 2];
        const original = source.slice();

        const result = partition(source, (n) => n === 1);

        expect(result).toEqual([[1], [2]]);
        expect(source).toStrictEqual(original);
    });
});
