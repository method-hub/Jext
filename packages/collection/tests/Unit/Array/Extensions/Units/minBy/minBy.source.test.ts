import { describe, expect, it } from 'vitest';
import { minBy } from '@Collection/Array/extensions/minBy';

describe('minBy should leave the source array unchanged', () => {
    it('when it computes the result', () => {
        const source = [1, 2];
        const original = source.slice();

        const result = minBy(source, (n) => -n);

        expect(result).toEqual(2);
        expect(source).toStrictEqual(original);
    });
});
