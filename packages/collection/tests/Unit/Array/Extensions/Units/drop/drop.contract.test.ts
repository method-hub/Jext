import { describe, expect, it } from 'vitest';
import { drop } from '@Collection/Array/extensions/drop';

describe('drop should preserve the source when computing the result', () => {
    it('when applied to a representative array', () => {
        const source = [1, 2];
        const original = source.slice();

        const result = drop(source, 1);

        expect(result).toEqual([2]);
        expect(source).toStrictEqual(original);
    });
});
