import { describe, expect, it } from 'vitest';
import ArrayExtensions from '@Collection/Array/ArrayExtensions';

describe('ArrayExtensions.same should preserve the source when computing the result', () => {
    it('when applied to a representative array', () => {
        const source = [1, 2];
        const original = source.slice();

        const result = ArrayExtensions.of(source).same([1, 2]);

        expect(result).toEqual(true);
        expect(source).toStrictEqual(original);
    });
});
