import { describe, expect, it } from 'vitest';
import { zip } from '@Collection/Array/extensions/zip';

describe('zip should leave the source array unchanged', () => {
    it('when it computes the result', () => {
        const source = [1, 2];
        const original = source.slice();

        const result = zip(source, ['a']);

        expect(result).toEqual([
            [1, 'a'],
            [2, void 0],
        ]);
        expect(source).toStrictEqual(original);
    });
});
