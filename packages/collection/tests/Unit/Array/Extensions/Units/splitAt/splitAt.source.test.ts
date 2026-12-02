import { describe, expect, it } from 'vitest';
import { splitAt } from '@Collection/Array/extensions/splitAt';

describe('splitAt should leave the source array unchanged', () => {
    it('when it computes the result', () => {
        const source = [1, 2];
        const original = source.slice();

        const result = splitAt(source, 1);

        expect(result).toEqual([[1], [2]]);
        expect(source).toStrictEqual(original);
    });
});
