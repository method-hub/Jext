import { describe, expect, it } from 'vitest';
import ArrayExtensions from '@Collection/Array/ArrayExtensions';

describe('ArrayExtensions.groupBy should preserve the source when computing the result', () => {
    it('when applied to a representative array', () => {
        const source = [1, 2, 3];
        const original = source.slice();

        const result = ArrayExtensions.of(source).groupBy((n) => n % 2);

        expect(result).toEqual(
            new Map([
                [1, [1, 3]],
                [0, [2]],
            ])
        );
        expect(source).toStrictEqual(original);
    });
});
