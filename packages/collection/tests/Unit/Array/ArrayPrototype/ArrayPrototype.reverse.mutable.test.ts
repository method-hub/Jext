import { describe, expect, it } from 'vitest';
import ArrayExtensions from '@Collection/Array/ArrayExtensions';

describe('ArrayPrototype.reverse should write to the wrapper and return it', () => {
    it('when the wrapper is mutable', () => {
        const source = [1, 2, 3];
        const wrapper = ArrayExtensions.of(source).mutable();

        const result = wrapper.reverse();

        expect(result).toBe(wrapper);
        expect(result.get()).toEqual([3, 2, 1]);
        expect(source).toEqual([1, 2, 3]);
    });
});
