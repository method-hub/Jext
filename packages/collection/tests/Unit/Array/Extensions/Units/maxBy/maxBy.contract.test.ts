import { describe, expect, it } from 'vitest';
import { maxBy } from '@Collection/Array/extensions/maxBy';

describe('maxBy should preserve the source when computing the result', () => {
    it('when applied to a representative array', () => {
        const source = [1, 2];
        const original = source.slice();

        const result = maxBy(source, (n) => -n);

        expect(result).toEqual(1);
        expect(source).toStrictEqual(original);
    });
});
