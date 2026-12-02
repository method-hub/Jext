import { describe, expect, it } from 'vitest';
import { filterDefined } from '@Collection/Array/extensions/filterDefined';

describe('filterDefined should preserve the source when computing the result', () => {
    it('when applied to a representative array', () => {
        const source = [void 0, null, 1];
        const original = source.slice();

        const result = filterDefined(source);

        expect(result).toEqual([null, 1]);
        expect(source).toStrictEqual(original);
    });
});
