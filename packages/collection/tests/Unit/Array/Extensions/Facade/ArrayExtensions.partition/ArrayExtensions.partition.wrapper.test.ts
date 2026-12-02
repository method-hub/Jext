import { describe, expect, it } from 'vitest';
import ArrayExtensions from '@Collection/Array/ArrayExtensions';

describe('ArrayExtensions.partition should return two new wrappers', () => {
    it('when the array has elements for both parts', () => {
        const wrapper = ArrayExtensions.of([1, 2, 3, 4]);

        const [left, right] = wrapper.partition((n) => n % 2 === 0);

        expect(left).toBeInstanceOf(ArrayExtensions);
        expect(right).toBeInstanceOf(ArrayExtensions);
        expect(left.get()).toEqual([2, 4]);
        expect(right.get()).toEqual([1, 3]);
    });
});
