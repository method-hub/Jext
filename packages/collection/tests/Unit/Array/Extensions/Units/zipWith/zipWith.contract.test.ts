import { describe, expect, it } from 'vitest';
import { zipWith } from '@Collection/Array/extensions/zipWith';

describe('zipWith should preserve the source when computing the result', () => {
    it('when applied to a representative array', () => {
        const source = [1, 2];
        const original = source.slice();

        const result = zipWith(source, (n, letter) => String(n) + (letter ?? ''), ['a']);

        expect(result).toEqual(['1a', '2']);
        expect(source).toStrictEqual(original);
    });
});
