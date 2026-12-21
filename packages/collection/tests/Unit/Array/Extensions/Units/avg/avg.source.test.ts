import { describe, expect, it } from 'vitest';
import { avg } from '@Collection/Array/extensions/avg';

describe('avg should leave the source array unchanged', () => {
    it('when it computes the result', () => {
        const source = [1, 2];
        const original = source.slice();

        const result = avg(source);

        expect(result).toEqual(1.5);
        expect(source).toStrictEqual(original);
    });
});
