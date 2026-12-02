import { describe, expect, it } from 'vitest';
import { diff } from '@Collection/Array/extensions/diff';

describe('diff should preserve the source when computing the result', () => {
    it('when applied to a representative array', () => {
        const source = [1, 1, 2];
        const original = source.slice();

        const result = diff(source, [2]);

        expect(result).toEqual([1, 1]);
        expect(source).toStrictEqual(original);
    });
});
