import { describe, expect, it } from 'vitest';
import { last } from '@Collection/Array/extensions/last';

describe('last should preserve the source when computing the result', () => {
    it('when applied to a representative array', () => {
        const source = [1, 2];
        const original = source.slice();

        const result = last(source);

        expect(result).toEqual(2);
        expect(source).toStrictEqual(original);
    });
});
