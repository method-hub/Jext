import { describe, expect, it } from 'vitest';
import { scan } from '@Collection/Array/extensions/scan';

describe('scan should preserve the source when computing the result', () => {
    it('when applied to a representative array', () => {
        const source = [1, 2];
        const original = source.slice();

        const result = scan(source, (sum, n) => sum + n, 0);

        expect(result).toEqual([1, 3]);
        expect(source).toStrictEqual(original);
    });
});
