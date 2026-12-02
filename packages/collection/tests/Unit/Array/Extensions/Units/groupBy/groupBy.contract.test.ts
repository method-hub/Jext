import { describe, expect, it } from 'vitest';
import { groupBy } from '@Collection/Array/extensions/groupBy';

describe('groupBy should preserve the source when computing the result', () => {
    it('when applied to a representative array', () => {
        const source = [1, 2, 3];
        const original = source.slice();

        const result = groupBy(source, (n) => n % 2);

        expect(result).toEqual(
            new Map([
                [1, [1, 3]],
                [0, [2]],
            ])
        );
        expect(source).toStrictEqual(original);
    });
});
