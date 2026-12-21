import { describe, expect, it } from 'vitest';
import { after } from '@Collection/Array/extensions/after';

describe('after should leave the source array unchanged', () => {
    it('when it computes the result', () => {
        const source = [1, 2];
        const original = source.slice();

        const result = after(source, 1, 8, 9);

        expect(result).toEqual([1, 8, 9, 2]);
        expect(source).toStrictEqual(original);
    });
});
