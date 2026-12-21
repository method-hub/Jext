import { describe, expect, it } from 'vitest';
import { sum } from '@Collection/Array/extensions/sum';

describe('sum should leave the source array unchanged', () => {
    it('when it computes the result', () => {
        const source = [1, 2];
        const original = source.slice();

        const result = sum(source);

        expect(result).toEqual(3);
        expect(source).toStrictEqual(original);
    });
});
