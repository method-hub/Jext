import { describe, expect, it } from 'vitest';
import { scan } from '@Collection/Array/extensions/scan';

describe('scan should leave the source array unchanged', () => {
    it('when it computes the result', () => {
        const source = [1, 2];
        const original = source.slice();

        const result = scan(source, (sum, n) => sum + n, 0);

        expect(result).toEqual([1, 3]);
        expect(source).toStrictEqual(original);
    });
});
