import { describe, expect, it } from 'vitest';
import ArrayExtensions from '@Collection/Array/ArrayExtensions';

describe('ArrayExtensions.sumBy should preserve the source when computing the result', () => {
    it('when applied to a representative array', () => {
        const source = [1, 2];
        const original = source.slice();

        const result = ArrayExtensions.of(source).sumBy((n) => -n);

        expect(result).toEqual(-3);
        expect(source).toStrictEqual(original);
    });
});
