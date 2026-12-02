import { describe, expect, it } from 'vitest';
import { sum } from '@Collection/Array/extensions/sum';

describe('sum should preserve the source when computing the result', () => {
    it('when applied to a representative array', () => {
        const source = [1, 2];
        const original = source.slice();

        const result = sum(source);

        expect(result).toEqual(3);
        expect(source).toStrictEqual(original);
    });
});
