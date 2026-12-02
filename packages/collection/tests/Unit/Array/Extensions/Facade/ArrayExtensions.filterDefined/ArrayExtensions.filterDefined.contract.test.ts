import { describe, expect, it } from 'vitest';
import ArrayExtensions from '@Collection/Array/ArrayExtensions';

describe('ArrayExtensions.filterDefined should preserve the source when computing the result', () => {
    it('when applied to a representative array', () => {
        const source = [void 0, null, 1];
        const original = source.slice();

        const result = ArrayExtensions.of(source).filterDefined();

        expect(result.get()).toEqual([null, 1]);
        expect(source).toStrictEqual(original);
    });
});
