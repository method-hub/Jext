import { describe, expect, it } from 'vitest';
import ArrayExtensions from '@Collection/Array/ArrayExtensions';

describe('ArrayExtensions.tallyBy should preserve the source when computing the result', () => {
    it('when applied to a representative array', () => {
        const source = [1, 2, 3];
        const original = source.slice();

        const result = ArrayExtensions.of(source).tallyBy((n) => n % 2);

        expect(result).toEqual(
            new Map([
                [1, 2],
                [0, 1],
            ])
        );
        expect(source).toStrictEqual(original);
    });
});
