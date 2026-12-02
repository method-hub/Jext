import { describe, expect, it } from 'vitest';
import { shuffle } from '@Collection/Array/extensions/shuffle';

describe('shuffle should preserve the source when computing the result', () => {
    it('when applied to a representative array', () => {
        const source = [1, 2];
        const original = source.slice();

        const result = shuffle(source, () => 0);

        expect(result).toEqual([2, 1]);
        expect(source).toStrictEqual(original);
    });
});
