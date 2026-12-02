import { describe, expect, it } from 'vitest';
import { last } from '@Collection/Array/extensions/last';

describe('last should leave the source array unchanged', () => {
    it('when it computes the result', () => {
        const source = [1, 2];
        const original = source.slice();

        const result = last(source);

        expect(result).toEqual(2);
        expect(source).toStrictEqual(original);
    });
});
