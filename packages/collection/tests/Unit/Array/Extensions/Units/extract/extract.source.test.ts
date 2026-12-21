import { describe, expect, it } from 'vitest';
import { extract } from '@Collection/Array/extensions/extract';

describe('extract should leave the source array unchanged', () => {
    it('when it computes the result', () => {
        const source = [1, [2, 3]];
        const original = source.slice();

        const result = extract(source, [2]);

        expect(result).toEqual([2]);
        expect(source).toStrictEqual(original);
    });
});
