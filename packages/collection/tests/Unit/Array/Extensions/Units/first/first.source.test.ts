import { describe, expect, it } from 'vitest';
import { first } from '@Collection/Array/extensions/first';

describe('first should leave the source array unchanged', () => {
    it('when it computes the result', () => {
        const source = [1, 2];
        const original = source.slice();

        const result = first(source);

        expect(result).toEqual(1);
        expect(source).toStrictEqual(original);
    });
});
