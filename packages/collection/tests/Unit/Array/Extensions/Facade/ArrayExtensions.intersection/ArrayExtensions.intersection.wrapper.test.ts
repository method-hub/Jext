import { describe, expect, it } from 'vitest';
import ArrayExtensions from '@Collection/Array/ArrayExtensions';

describe('ArrayExtensions.intersection should return a new wrapper of the result', () => {
    it('when the wrapper is immutable (the default)', () => {
        const wrapper = ArrayExtensions.of([1, 2, 2, 3]);

        const result = wrapper.intersection([3, 2, 9]);

        expect(result).toBeInstanceOf(ArrayExtensions);
        expect(result).not.toBe(wrapper);
        expect(result.get()).toEqual([2, 3]);
    });
});
