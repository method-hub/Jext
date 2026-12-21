import { describe, expect, it } from 'vitest';
import ArrayExtensions from '@Collection/Array/ArrayExtensions';

describe('ArrayExtensions.empty should leave the source array unchanged', () => {
    it('when it computes the result', () => {
        const source = [] as number[];
        const original = source.slice();

        const result = ArrayExtensions.of(source).empty().get();

        expect(result).toEqual(true);
        expect(source).toStrictEqual(original);
    });
});
