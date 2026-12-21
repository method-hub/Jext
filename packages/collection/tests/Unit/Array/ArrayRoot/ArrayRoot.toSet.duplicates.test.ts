import { describe, expect, it } from 'vitest';
import ArrayExtensions from '@Collection/Array/ArrayExtensions';

describe('ArrayRoot.toSet should return a raw set without duplicates', () => {
    it('when the array repeats values', () => {
        const sut = ArrayExtensions.of<number>([1, 1, 2]);

        const result = sut.toSet();

        expect(result).toEqual(new Set([1, 2]));
    });
});
