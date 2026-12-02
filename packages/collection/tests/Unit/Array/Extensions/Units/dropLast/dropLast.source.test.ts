import { describe, expect, it } from 'vitest';
import { dropLast } from '@Collection/Array/extensions/dropLast';

describe('dropLast should leave the source array unchanged', () => {
    it('when it computes the result', () => {
        const source = [1, 2];
        const original = source.slice();

        const result = dropLast(source, 1);

        expect(result).toEqual([1]);
        expect(source).toStrictEqual(original);
    });
});
