import { describe, expect, it } from 'vitest';
import { dropWhile } from '@Collection/Array/extensions/dropWhile';

describe('dropWhile should leave the source array unchanged', () => {
    it('when it computes the result', () => {
        const source = [1, 2];
        const original = source.slice();

        const result = dropWhile(source, (n) => n < 2);

        expect(result).toEqual([2]);
        expect(source).toStrictEqual(original);
    });
});
