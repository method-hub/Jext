import { describe, expect, it } from 'vitest';
import ArrayExtensions from '@Collection/Array/ArrayExtensions';

describe('ArrayPrototype.flatMap should leave the source array unchanged', () => {
    it('when the wrapper is immutable (the default)', () => {
        const source = [1, 2];

        const result = ArrayExtensions.of(source).flatMap((n) => [n, -n]);

        expect(result.get()).toEqual([1, -1, 2, -2]);
        expect(source).toEqual([1, 2]);
    });
});
