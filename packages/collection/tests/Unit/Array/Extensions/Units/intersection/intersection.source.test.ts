import { describe, expect, it } from 'vitest';
import { intersection } from '@Collection/Array/extensions/intersection';

describe('intersection should leave the source array unchanged', () => {
    it('when it computes the result', () => {
        const source = [1, 2];
        const original = source.slice();

        const result = intersection(source, [2, 3]);

        expect(result).toEqual([2]);
        expect(source).toStrictEqual(original);
    });
});
