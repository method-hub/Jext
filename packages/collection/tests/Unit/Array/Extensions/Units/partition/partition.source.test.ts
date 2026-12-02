import { describe, expect, it } from 'vitest';
import { partition } from '@Collection/Array/extensions/partition';

describe('partition should leave the source array unchanged', () => {
    it('when it computes the result', () => {
        const source = [1, 2];
        const original = source.slice();

        const result = partition(source, (n) => n === 1);

        expect(result).toEqual([[1], [2]]);
        expect(source).toStrictEqual(original);
    });
});
