import { describe, expect, it } from 'vitest';
import ArrayExtensions from '@Collection/Array/ArrayExtensions';

describe('ArrayPrototype.splice should return the wrapper of the array, not the removed elements', () => {
    it('when elements are removed', () => {
        const wrapper = ArrayExtensions.of([1, 2, 3]);

        const result = wrapper.splice(0, 2);

        expect(result.get()).toEqual([3]);
    });
});
