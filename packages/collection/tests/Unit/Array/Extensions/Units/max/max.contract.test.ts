import { describe, expect, it } from 'vitest';
import { max } from '@Collection/Array/extensions/max';

describe('max should preserve the source when computing the result', () => {
    it('when applied to a representative array', () => {
        const source = [1, 2];
        const original = source.slice();

        const result = max(source);

        expect(result).toEqual(2);
        expect(source).toStrictEqual(original);
    });
});
