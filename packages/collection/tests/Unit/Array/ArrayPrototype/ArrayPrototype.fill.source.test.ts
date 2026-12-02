import { describe, expect, it } from 'vitest';
import ArrayExtensions from '@Collection/Array/ArrayExtensions';

describe('ArrayPrototype.fill should leave the source array unchanged', () => {
    it('when the wrapper is immutable (the default)', () => {
        const source = [1, 2];

        const result = ArrayExtensions.of(source).fill(0, 1);

        expect(result.get()).toEqual([1, 0]);
        expect(source).toEqual([1, 2]);
    });
});
