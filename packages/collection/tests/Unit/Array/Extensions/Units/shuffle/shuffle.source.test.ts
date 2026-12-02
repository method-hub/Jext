import { describe, expect, it } from 'vitest';
import { shuffle } from '@Collection/Array/extensions/shuffle';

describe('shuffle should leave the source array unchanged', () => {
    it('when it computes the result', () => {
        const source = [1, 2];
        const original = source.slice();

        const result = shuffle(source, () => 0);

        expect(result).toEqual([2, 1]);
        expect(source).toStrictEqual(original);
    });
});
