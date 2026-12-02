import { describe, expect, it } from 'vitest';
import { first } from '@Collection/Array/extensions/first';

describe('first should preserve the source when computing the result', () => {
    it('when applied to a representative array', () => {
        const source = [1, 2];
        const original = source.slice();

        const result = first(source);

        expect(result).toEqual(1);
        expect(source).toStrictEqual(original);
    });
});
