import { describe, expect, it } from 'vitest';
import { avgBy } from '@Collection/Array/extensions/avgBy';

describe('avgBy should preserve the source when computing the result', () => {
    it('when applied to a representative array', () => {
        const source = [1, 2];
        const original = source.slice();

        const result = avgBy(source, (n) => -n);

        expect(result).toEqual(-1.5);
        expect(source).toStrictEqual(original);
    });
});
