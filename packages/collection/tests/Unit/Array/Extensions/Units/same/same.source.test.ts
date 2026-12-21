import { describe, expect, it } from 'vitest';
import { same } from '@Collection/Array/extensions/same';

describe('same should leave the source array unchanged', () => {
    it('when it computes the result', () => {
        const source = [1, 2];
        const original = source.slice();

        const result = same(source, [1, 2]);

        expect(result).toEqual(true);
        expect(source).toStrictEqual(original);
    });
});
