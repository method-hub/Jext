import { describe, expect, it } from 'vitest';
import ArrayExtensions from '@Collection/Array/ArrayExtensions';

describe('ArrayPrototype.push should return a copy of the same elements', () => {
    it('when no elements are given', () => {
        const wrapper = ArrayExtensions.of([1, 2]);

        const result = wrapper.push();

        expect(result.get()).toEqual([1, 2]);
        expect(result).not.toBe(wrapper);
    });
});
