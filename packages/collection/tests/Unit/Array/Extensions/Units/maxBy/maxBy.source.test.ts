import { describe, expect, it } from 'vitest';
import { maxBy } from '@Collection/Array/extensions/maxBy';

describe('maxBy should leave the source array unchanged', () => {
    it('when it computes the result', () => {
        const source = [1, 2];
        const original = source.slice();

        const result = maxBy(source, (n) => -n);

        expect(result).toEqual(1);
        expect(source).toStrictEqual(original);
    });
});
