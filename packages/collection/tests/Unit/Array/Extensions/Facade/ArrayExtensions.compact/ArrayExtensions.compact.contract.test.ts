import { describe, expect, it } from 'vitest';
import ArrayExtensions from '@Collection/Array/ArrayExtensions';

describe('ArrayExtensions.compact should preserve the source when computing the result', () => {
    it('when applied to a representative array', () => {
        const source = [0, 1, false, ''];
        const original = source.slice();

        const result = ArrayExtensions.of(source).compact();

        expect(result.get()).toEqual([1]);
        expect(source).toStrictEqual(original);
    });
});
