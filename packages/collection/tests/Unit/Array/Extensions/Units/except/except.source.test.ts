import { describe, expect, it } from 'vitest';
import { except } from '@Collection/Array/extensions/except';

describe('except should leave the source array unchanged', () => {
    it('when it computes the result', () => {
        const source = [1, 1, 2];
        const original = source.slice();

        const result = except(source, 2);

        expect(result).toEqual([1, 1]);
        expect(source).toStrictEqual(original);
    });
});
