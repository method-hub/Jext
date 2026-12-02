import { describe, expect, it } from 'vitest';
import { repeat } from '@Collection/Array/extensions/repeat';

describe('repeat should preserve the source when computing the result', () => {
    it('when applied to a representative array', () => {
        const source = [1, 2];
        const original = source.slice();

        const result = repeat(source, 2);

        expect(result).toEqual([1, 2, 1, 2]);
        expect(source).toStrictEqual(original);
    });
});
