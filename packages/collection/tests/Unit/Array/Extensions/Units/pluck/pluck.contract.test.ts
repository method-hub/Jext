import { describe, expect, it } from 'vitest';
import { pluck } from '@Collection/Array/extensions/pluck';

describe('pluck should preserve the source when computing the result', () => {
    it('when applied to a representative array', () => {
        const source = [{ id: 1 }, { id: 2 }];
        const original = source.slice();

        const result = pluck(source, 'id');

        expect(result).toEqual([1, 2]);
        expect(source).toStrictEqual(original);
    });
});
