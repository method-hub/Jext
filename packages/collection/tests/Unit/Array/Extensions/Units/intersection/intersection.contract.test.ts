import { describe, expect, it } from 'vitest';
import { intersection } from '@Collection/Array/extensions/intersection';

describe('intersection should preserve the source when computing the result', () => {
    it('when applied to a representative array', () => {
        const source = [1, 2];
        const original = source.slice();

        const result = intersection(source, [2, 3]);

        expect(result).toEqual([2]);
        expect(source).toStrictEqual(original);
    });
});
