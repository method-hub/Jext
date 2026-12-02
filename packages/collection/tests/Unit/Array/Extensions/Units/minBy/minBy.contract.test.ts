import { describe, expect, it } from 'vitest';
import { minBy } from '@Collection/Array/extensions/minBy';

describe('minBy should preserve the source when computing the result', () => {
    it('when applied to a representative array', () => {
        const source = [1, 2];
        const original = source.slice();

        const result = minBy(source, (n) => -n);

        expect(result).toEqual(2);
        expect(source).toStrictEqual(original);
    });
});
