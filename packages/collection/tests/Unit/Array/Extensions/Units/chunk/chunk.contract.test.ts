import { describe, expect, it } from 'vitest';
import { chunk } from '@Collection/Array/extensions/chunk';

describe('chunk should preserve the source when computing the result', () => {
    it('when applied to a representative array', () => {
        const source = [1, 2, 3];
        const original = source.slice();

        const result = chunk(source, 2);

        expect(result).toEqual([[1, 2], [3]]);
        expect(source).toStrictEqual(original);
    });
});
