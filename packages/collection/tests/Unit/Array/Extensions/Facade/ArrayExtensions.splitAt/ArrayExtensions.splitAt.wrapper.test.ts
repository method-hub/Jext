import { describe, expect, it } from 'vitest';
import ArrayExtensions from '@Collection/Array/ArrayExtensions';

describe('ArrayExtensions.splitAt should return two new wrappers', () => {
    it('when the array has elements for both parts', () => {
        const wrapper = ArrayExtensions.of([1, 2, 3, 4]);

        const [left, right] = wrapper.splitAt(1);

        expect(left).toBeInstanceOf(ArrayExtensions);
        expect(right).toBeInstanceOf(ArrayExtensions);
        expect(left.get()).toEqual([1]);
        expect(right.get()).toEqual([2, 3, 4]);
    });
});
