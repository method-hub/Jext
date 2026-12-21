import { describe, expect, it } from 'vitest';
import { before } from '@Collection/Array/extensions/before';

describe('before should leave the source array unchanged', () => {
    it('when it computes the result', () => {
        const source = [1, 2];
        const original = source.slice();

        const result = before(source, 2, 8, 9);

        expect(result).toEqual([1, 8, 9, 2]);
        expect(source).toStrictEqual(original);
    });
});
