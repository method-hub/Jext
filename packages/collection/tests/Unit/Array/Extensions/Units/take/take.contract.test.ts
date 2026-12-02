import { describe, expect, it } from 'vitest';
import { take } from '@Collection/Array/extensions/take';

describe('take should preserve the source when computing the result', () => {
    it('when applied to a representative array', () => {
        const source = [1, 2];
        const original = source.slice();

        const result = take(source, 1);

        expect(result).toEqual([1]);
        expect(source).toStrictEqual(original);
    });
});
