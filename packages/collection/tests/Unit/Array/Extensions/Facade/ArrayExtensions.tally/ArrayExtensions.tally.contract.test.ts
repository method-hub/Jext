import { describe, expect, it } from 'vitest';
import ArrayExtensions from '@Collection/Array/ArrayExtensions';

describe('ArrayExtensions.tally should preserve the source when computing the result', () => {
    it('when applied to a representative array', () => {
        const source = [1, 1, 2];
        const original = source.slice();

        const result = ArrayExtensions.of(source).tally();

        expect(result).toEqual(
            new Map([
                [1, 2],
                [2, 1],
            ])
        );
        expect(source).toStrictEqual(original);
    });
});
