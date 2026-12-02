import { describe, expect, it } from 'vitest';
import { same } from '@Collection/Array/extensions/same';

describe('same should preserve the source when computing the result', () => {
    it('when applied to a representative array', () => {
        const source = [1, 2];
        const original = source.slice();

        const result = same(source, [1, 2]);

        expect(result).toEqual(true);
        expect(source).toStrictEqual(original);
    });
});
