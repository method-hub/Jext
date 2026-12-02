import { describe, expect, it } from 'vitest';
import { after } from '@Collection/Array/extensions/after';

describe('after should preserve the source when computing the result', () => {
    it('when applied to a representative array', () => {
        const source = [1, 2];
        const original = source.slice();

        const result = after(source, 1, [8, 9]);

        expect(result).toEqual([1, 8, 9, 2]);
        expect(source).toStrictEqual(original);
    });
});
