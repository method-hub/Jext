import { describe, expect, it } from 'vitest';
import { dissimilar } from '@Collection/Array/extensions/dissimilar';

describe('dissimilar should preserve the source when computing the result', () => {
    it('when applied to a representative array', () => {
        const source = [1, 1, 2];
        const original = source.slice();

        const result = dissimilar(source);

        expect(result).toEqual([1, 2]);
        expect(source).toStrictEqual(original);
    });
});
