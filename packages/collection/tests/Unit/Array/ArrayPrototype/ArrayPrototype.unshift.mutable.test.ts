import { describe, expect, it } from 'vitest';
import ArrayExtensions from '@Collection/Array/ArrayExtensions';

describe('ArrayPrototype.unshift should write to the wrapper and return it', () => {
    it('when the wrapper is mutable', () => {
        const source = [1, 2];
        const wrapper = ArrayExtensions.of(source).mutable();

        const result = wrapper.unshift(0);

        expect(result).toBe(wrapper);
        expect(result.get()).toEqual([0, 1, 2]);
        expect(source).toEqual([1, 2]);
    });
});
