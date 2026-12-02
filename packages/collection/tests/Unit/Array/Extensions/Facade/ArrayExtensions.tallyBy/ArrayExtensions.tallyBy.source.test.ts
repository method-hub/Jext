import { describe, expect, it } from 'vitest';
import ArrayExtensions from '@Collection/Array/ArrayExtensions';

describe('ArrayExtensions.tallyBy should leave the source array unchanged', () => {
    it('when it computes the result', () => {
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
