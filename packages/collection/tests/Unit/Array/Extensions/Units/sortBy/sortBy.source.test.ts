import { describe, expect, it } from 'vitest';
import { sortBy } from '@Collection/Array/extensions/sortBy';

describe('sortBy should leave the source array unchanged', () => {
    it('when it computes the result', () => {
        const source = [1, 2];
        const original = source.slice();

        const result = sortBy(source, (n) => n, 'desc');

        expect(result).toEqual([2, 1]);
        expect(source).toStrictEqual(original);
    });
});
