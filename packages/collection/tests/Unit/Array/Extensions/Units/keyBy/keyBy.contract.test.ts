import { describe, expect, it } from 'vitest';
import { keyBy } from '@Collection/Array/extensions/keyBy';

describe('keyBy should preserve the source when computing the result', () => {
    it('when applied to a representative array', () => {
        const source = [
            { id: 1, n: 2 },
            { id: 1, n: 3 },
        ];
        const original = source.slice();

        const result = keyBy(source, 'id');

        expect(result).toEqual(new Map([[1, { id: 1, n: 3 }]]));
        expect(source).toStrictEqual(original);
    });
});
