import { describe, expect, it } from 'vitest';
import { chunk } from '@Collection/Array/extensions/chunk';

describe('chunk should leave the source array unchanged', () => {
    it('when it computes the result', () => {
        const source = [1, 2, 3];
        const original = source.slice();

        const result = chunk(source, 2);

        expect(result).toEqual([[1, 2], [3]]);
        expect(source).toStrictEqual(original);
    });
});
