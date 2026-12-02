import { describe, expect, it } from 'vitest';
import { max } from '@Collection/Array/extensions/max';

describe('max should leave the source array unchanged', () => {
    it('when it computes the result', () => {
        const source = [1, 2];
        const original = source.slice();

        const result = max(source);

        expect(result).toEqual(2);
        expect(source).toStrictEqual(original);
    });
});
