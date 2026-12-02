import { describe, expect, it } from 'vitest';
import ArrayExtensions from '@Collection/Array/ArrayExtensions';

describe('ArrayExtensions.windowed should preserve the source when computing the result', () => {
    it('when applied to a representative array', () => {
        const source = [1, 2, 3];
        const original = source.slice();

        const result = ArrayExtensions.of(source).windowed(2);

        expect(result.get()).toEqual([
            [1, 2],
            [2, 3],
        ]);
        expect(source).toStrictEqual(original);
    });
});
