import { describe, expect, it } from 'vitest';
import { takeLast } from '@Collection/Array/extensions/takeLast';

describe('takeLast should leave the source array unchanged', () => {
    it('when it computes the result', () => {
        const source = [1, 2];
        const original = source.slice();

        const result = takeLast(source, 1);

        expect(result).toEqual([2]);
        expect(source).toStrictEqual(original);
    });
});
