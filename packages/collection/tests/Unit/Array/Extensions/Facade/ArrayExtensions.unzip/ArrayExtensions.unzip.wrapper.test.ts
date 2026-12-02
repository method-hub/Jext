import { describe, expect, it } from 'vitest';
import ArrayExtensions from '@Collection/Array/ArrayExtensions';

describe('ArrayExtensions.unzip should return a new wrapper of the result', () => {
    it('when the wrapper is immutable (the default)', () => {
        const wrapper = ArrayExtensions.of([[1, 'a'], [2, 'b'], [3]]);

        const result = wrapper.unzip();

        expect(result).toBeInstanceOf(ArrayExtensions);
        expect(result).not.toBe(wrapper);
        expect(result.get()).toEqual([
            [1, 2, 3],
            ['a', 'b', void 0],
        ]);
    });
});
