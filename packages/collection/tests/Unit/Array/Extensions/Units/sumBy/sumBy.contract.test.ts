import { describe, expect, it } from 'vitest';
import { sumBy } from '@Collection/Array/extensions/sumBy';

describe('sumBy should preserve the source when computing the result', () => {
    it('when applied to a representative array', () => {
        const source = [1, 2];
        const original = source.slice();

        const result = sumBy(source, (n) => -n);

        expect(result).toEqual(-3);
        expect(source).toStrictEqual(original);
    });
});
