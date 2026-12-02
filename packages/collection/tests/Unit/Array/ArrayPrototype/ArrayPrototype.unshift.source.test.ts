import { describe, expect, it } from 'vitest';
import ArrayExtensions from '@Collection/Array/ArrayExtensions';

describe('ArrayPrototype.unshift should leave the source array unchanged', () => {
    it('when the wrapper is immutable (the default)', () => {
        const source = [1, 2];

        const result = ArrayExtensions.of(source).unshift(4, 5);

        expect(result.get()).toEqual([4, 5, 1, 2]);
        expect(source).toEqual([1, 2]);
    });
});
