import { describe, expect, it } from 'vitest';
import { tally } from '@Collection/Array/extensions/tally';

describe('tally should leave the source array unchanged', () => {
    it('when it computes the result', () => {
        const source = [1, 1, 2];
        const original = source.slice();

        const result = tally(source);

        expect(result).toEqual(
            new Map([
                [1, 2],
                [2, 1],
            ])
        );
        expect(source).toStrictEqual(original);
    });
});
