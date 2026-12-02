import { describe, expect, it } from 'vitest';
import { equal } from '@Collection/Array/extensions/equal';

describe('equal should leave the source array unchanged', () => {
    it('when it computes the result', () => {
        const source = [1, 2];
        const original = source.slice();

        const result = equal(source, [1, 2]);

        expect(result).toEqual(true);
        expect(source).toStrictEqual(original);
    });
});
