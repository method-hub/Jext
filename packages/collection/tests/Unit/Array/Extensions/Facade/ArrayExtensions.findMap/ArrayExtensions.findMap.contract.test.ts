import { describe, expect, it } from 'vitest';
import ArrayExtensions from '@Collection/Array/ArrayExtensions';

describe('ArrayExtensions.findMap should preserve the source when computing the result', () => {
    it('when applied to a representative array', () => {
        const source = [1, 2];
        const original = source.slice();

        const result = ArrayExtensions.of(source).findMap((n) => (n === 2 ? false : void 0));

        expect(result).toEqual(false);
        expect(source).toStrictEqual(original);
    });
});
