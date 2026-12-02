import { describe, expect, it } from 'vitest';
import ArrayExtensions from '@Collection/Array/ArrayExtensions';

describe('ArrayExtensions.drop should return a new wrapper of the result', () => {
    it('when the wrapper is immutable (the default)', () => {
        const wrapper = ArrayExtensions.of([1, 2, 3, 4]);

        const result = wrapper.drop(2);

        expect(result).toBeInstanceOf(ArrayExtensions);
        expect(result).not.toBe(wrapper);
        expect(result.get()).toEqual([3, 4]);
    });
});
