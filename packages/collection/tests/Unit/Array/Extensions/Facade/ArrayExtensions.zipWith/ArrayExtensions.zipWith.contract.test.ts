import { describe, expect, it } from 'vitest';
import ArrayExtensions from '@Collection/Array/ArrayExtensions';

describe('ArrayExtensions.zipWith should preserve the source when computing the result', () => {
    it('when applied to a representative array', () => {
        const source = [1, 2];
        const original = source.slice();

        const result = ArrayExtensions.of(source).zipWith((n, letter) => String(n) + (letter ?? ''), ['a']);

        expect(result.get()).toEqual(['1a', '2']);
        expect(source).toStrictEqual(original);
    });
});
