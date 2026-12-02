import { describe, expect, it } from 'vitest';
import { except } from '@Collection/Array/extensions/except';

describe('except should preserve the source when computing the result', () => {
    it('when applied to a representative array', () => {
        const source = [1, 1, 2];
        const original = source.slice();

        const result = except(source, [2]);

        expect(result).toEqual([1, 1]);
        expect(source).toStrictEqual(original);
    });
});
