import { describe, expect, it } from 'vitest';
import ArrayExtensions from '@Collection/Array/ArrayExtensions';

describe('ArrayPrototype.copyWithin should write to the wrapper and return it', () => {
    it('when the wrapper is mutable', () => {
        const source = [1, 2, 3];
        const wrapper = ArrayExtensions.of(source).mutable();

        const result = wrapper.copyWithin(0, 1);

        expect(result).toBe(wrapper);
        expect(result.get()).toEqual([2, 3, 3]);
        expect(source).toEqual([1, 2, 3]);
    });
});
