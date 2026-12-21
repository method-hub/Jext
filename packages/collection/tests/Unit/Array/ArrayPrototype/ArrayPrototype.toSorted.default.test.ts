import { describe, expect, it } from 'vitest';
import ArrayExtensions from '@Collection/Array/ArrayExtensions';

describe('ArrayPrototype.toSorted should compare elements as strings', () => {
    it('when no comparator is given', () => {
        const wrapper = ArrayExtensions.of([10, 9, 1]);

        const result = wrapper.toSorted();

        expect(result.get()).toEqual([1, 10, 9]);
    });
});
