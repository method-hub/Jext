import { describe, expect, it } from 'vitest';
import { findMap } from '@Collection/Array/extensions/findMap';

describe('findMap should preserve the source when computing the result', () => {
    it('when applied to a representative array', () => {
        const source = [1, 2];
        const original = source.slice();

        const result = findMap(source, (n) => (n === 2 ? false : void 0));

        expect(result).toEqual(false);
        expect(source).toStrictEqual(original);
    });
});
