import { describe, expect, it } from 'vitest';
import ArrayExtensions from '@Collection/Array/ArrayExtensions';

describe('ArrayExtensions.zip should return a new wrapper of the result', () => {
    it('when the wrapper is immutable (the default)', () => {
        const wrapper = ArrayExtensions.of([1, 2, 3]);

        const result = wrapper.zip(['a', 'b']);

        expect(result).toBeInstanceOf(ArrayExtensions);
        expect(result).not.toBe(wrapper);
        expect(result.get()).toEqual([
            [1, 'a'],
            [2, 'b'],
            [3, void 0],
        ]);
    });
});
