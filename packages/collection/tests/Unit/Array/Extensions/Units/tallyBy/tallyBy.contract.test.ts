import { describe, expect, it } from 'vitest';
import { tallyBy } from '@Collection/Array/extensions/tallyBy';

describe('tallyBy should preserve the source when computing the result', () => {
    it('when applied to a representative array', () => {
        const source = [1, 2, 3];
        const original = source.slice();

        const result = tallyBy(source, (n) => n % 2);

        expect(result).toEqual(
            new Map([
                [1, 2],
                [0, 1],
            ])
        );
        expect(source).toStrictEqual(original);
    });
});
