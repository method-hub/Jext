import { describe, expect, it } from 'vitest';
import { avgBy } from '@Collection/Array/extensions/avgBy';

describe('avgBy should leave the source array unchanged', () => {
    it('when it computes the result', () => {
        const source = [1, 2];
        const original = source.slice();

        const result = avgBy(source, (n) => -n);

        expect(result).toEqual(-1.5);
        expect(source).toStrictEqual(original);
    });
});
