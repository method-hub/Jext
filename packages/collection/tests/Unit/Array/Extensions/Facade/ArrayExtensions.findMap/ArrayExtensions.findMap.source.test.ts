import { describe, expect, it } from 'vitest';
import ArrayExtensions from '@Collection/Array/ArrayExtensions';

describe('ArrayExtensions.findMap should leave the source array unchanged', () => {
    it('when it computes the result', () => {
        const source = [1, 2];
        const original = source.slice();

        const result = ArrayExtensions.of(source).findMap((n) => (n === 2 ? false : void 0));

        expect(result).toEqual(false);
        expect(source).toStrictEqual(original);
    });
});
