import { describe, expect, it } from 'vitest';
import { dropLast } from '@Collection/Array/extensions/dropLast';

describe('dropLast should preserve the source when computing the result', () => {
    it('when applied to a representative array', () => {
        const source = [1, 2];
        const original = source.slice();

        const result = dropLast(source, 1);

        expect(result).toEqual([1]);
        expect(source).toStrictEqual(original);
    });
});
