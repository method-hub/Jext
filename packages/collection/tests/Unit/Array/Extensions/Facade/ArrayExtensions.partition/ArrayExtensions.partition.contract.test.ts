import { describe, expect, it } from 'vitest';
import ArrayExtensions from '@Collection/Array/ArrayExtensions';

describe('ArrayExtensions.partition should preserve the source when computing the result', () => {
    it('when applied to a representative array', () => {
        const source = [1, 2];
        const original = source.slice();

        const result = ArrayExtensions.of(source).partition((n) => n === 1);

        expect(result.map((part) => part.get())).toEqual([[1], [2]]);
        expect(source).toStrictEqual(original);
    });
});
