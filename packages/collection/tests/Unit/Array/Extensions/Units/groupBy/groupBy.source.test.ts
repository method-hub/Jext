import { describe, expect, it } from 'vitest';
import { groupBy } from '@Collection/Array/extensions/groupBy';

describe('groupBy should leave the source array unchanged', () => {
    it('when it computes the result', () => {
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
