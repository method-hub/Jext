import { describe, expect, it } from 'vitest';
import { repeat } from '@Collection/Array/extensions/repeat';

describe('repeat should leave the source array unchanged', () => {
    it('when it computes the result', () => {
        const source = [1, 2];
        const original = source.slice();

        const result = repeat(source, 2);

        expect(result).toEqual([1, 2, 1, 2]);
        expect(source).toStrictEqual(original);
    });
});
