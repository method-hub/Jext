import { describe, expect, it } from 'vitest';
import ArrayExtensions from '@Collection/Array/ArrayExtensions';

describe('ArrayPrototype.push should append an array argument as one element', () => {
    it('when the elements of the source are arrays', () => {
        const wrapper = ArrayExtensions.of<number[]>([[1]]);

        const result = wrapper.push([2, 3]);

        expect(result.get()).toEqual([[1], [2, 3]]);
    });
});
