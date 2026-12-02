import { describe, expect, it } from 'vitest';
import { extract } from '@Collection/Array/extensions/extract';

describe('extract should preserve the source when computing the result', () => {
    it('when applied to a representative array', () => {
        const source = [1, [2, 3]];
        const original = source.slice();

        const result = extract(source, [2]);

        expect(result).toEqual([2]);
        expect(source).toStrictEqual(original);
    });
});
