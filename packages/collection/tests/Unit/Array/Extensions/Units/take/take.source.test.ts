import { describe, expect, it } from 'vitest';
import { take } from '@Collection/Array/extensions/take';

describe('take should leave the source array unchanged', () => {
    it('when it computes the result', () => {
        const source = [1, 2];
        const original = source.slice();

        const result = take(source, 1);

        expect(result).toEqual([1]);
        expect(source).toStrictEqual(original);
    });
});
