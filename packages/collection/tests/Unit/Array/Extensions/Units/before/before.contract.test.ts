import { describe, expect, it } from 'vitest';
import { before } from '@Collection/Array/extensions/before';

describe('before should preserve the source when computing the result', () => {
    it('when applied to a representative array', () => {
        const source = [1, 2];
        const original = source.slice();

        const result = before(source, 2, [8, 9]);

        expect(result).toEqual([1, 8, 9, 2]);
        expect(source).toStrictEqual(original);
    });
});
