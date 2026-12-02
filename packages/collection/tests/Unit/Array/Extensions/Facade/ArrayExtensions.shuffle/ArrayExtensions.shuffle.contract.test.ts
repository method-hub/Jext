import { describe, expect, it } from 'vitest';
import ArrayExtensions from '@Collection/Array/ArrayExtensions';

describe('ArrayExtensions.shuffle should preserve the source when computing the result', () => {
    it('when applied to a representative array', () => {
        const source = [1, 2];
        const original = source.slice();

        const result = ArrayExtensions.of(source).shuffle(() => 0);

        expect(result.get()).toEqual([2, 1]);
        expect(source).toStrictEqual(original);
    });
});
