import { describe, expect, it } from 'vitest';
import ArrayExtensions from '@Collection/Array/ArrayExtensions';

describe('ArrayExtensions.except should return a new wrapper of the result', () => {
    it('when the wrapper is immutable (the default)', () => {
        const wrapper = ArrayExtensions.of([1, 1, 2]);

        const result = wrapper.except(2);

        expect(result).toBeInstanceOf(ArrayExtensions);
        expect(result).not.toBe(wrapper);
        expect(result.get()).toEqual([1, 1]);
    });
});
