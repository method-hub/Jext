import { describe, expect, it } from 'vitest';
import { takeWhile } from '@Collection/Array/extensions/takeWhile';

describe('takeWhile should preserve the source when computing the result', () => {
    it('when applied to a representative array', () => {
        const source = [1, 2];
        const original = source.slice();

        const result = takeWhile(source, (n) => n < 2);

        expect(result).toEqual([1]);
        expect(source).toStrictEqual(original);
    });
});
