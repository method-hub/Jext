import { describe, expect, it } from 'vitest';
import ArrayExtensions from '@Collection/Array/ArrayExtensions';

describe('ArrayExtensions.keyBy should preserve the source when computing the result', () => {
    it('when applied to a representative array', () => {
        const source = [
            { id: 1, n: 2 },
            { id: 1, n: 3 },
        ];
        const original = source.slice();

        const result = ArrayExtensions.of(source).keyBy('id');

        expect(result).toEqual(new Map([[1, { id: 1, n: 3 }]]));
        expect(source).toStrictEqual(original);
    });
});
