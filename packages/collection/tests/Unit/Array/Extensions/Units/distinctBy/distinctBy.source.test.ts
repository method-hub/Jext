import { describe, expect, it } from 'vitest';
import { distinctBy } from '@Collection/Array/extensions/distinctBy';

describe('distinctBy should leave the source array unchanged', () => {
    it('when it computes the result', () => {
        const source = [1, 2, 3];
        const original = source.slice();

        const result = distinctBy(source, (n) => n % 2);

        expect(result).toEqual([1, 2]);
        expect(source).toStrictEqual(original);
    });
});
