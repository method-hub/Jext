import { describe, expect, it } from 'vitest';
import ArrayExtensions from '@Collection/Array/ArrayExtensions';

describe('ArrayExtensions.empty should preserve the source when computing the result', () => {
    it('when applied to a representative array', () => {
        const source = [] as number[];
        const original = source.slice();

        const result = ArrayExtensions.of(source).empty();

        expect(result).toEqual(true);
        expect(source).toStrictEqual(original);
    });
});
