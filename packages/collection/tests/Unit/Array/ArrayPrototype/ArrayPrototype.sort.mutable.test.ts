import { describe, expect, it } from 'vitest';
import ArrayExtensions from '@Collection/Array/ArrayExtensions';

describe('ArrayPrototype.sort should write to the wrapper and return it', () => {
    it('when the wrapper is mutable', () => {
        const source = [3, 1, 2];
        const wrapper = ArrayExtensions.of(source).mutable();

        const result = wrapper.sort();

        expect(result).toBe(wrapper);
        expect(result.get()).toEqual([1, 2, 3]);
        expect(source).toEqual([3, 1, 2]);
    });
});
