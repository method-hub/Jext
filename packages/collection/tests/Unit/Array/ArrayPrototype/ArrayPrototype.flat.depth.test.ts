import { describe, expect, it } from 'vitest';
import ArrayExtensions from '@Collection/Array/ArrayExtensions';

describe('ArrayPrototype.flat should flatten to the given depth', () => {
    it('when the depth is 2', () => {
        const wrapper = ArrayExtensions.of([1, [2, [3, [4]]]]);

        const result = wrapper.flat(2);

        expect(result.get()).toEqual([1, 2, 3, [4]]);
    });
});
