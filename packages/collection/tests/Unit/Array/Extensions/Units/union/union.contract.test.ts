import { describe, expect, it } from 'vitest';
import { union } from '@Collection/Array/extensions/union';

describe('union should preserve the source when computing the result', () => {
    it('when applied to a representative array', () => {
        const source = [1, 2];
        const original = source.slice();

        const result = union(source, [2, 3]);

        expect(result).toEqual([1, 2, 3]);
        expect(source).toStrictEqual(original);
    });
});
