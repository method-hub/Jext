import { describe, expect, it } from 'vitest';
import ArrayExtensions from '@Collection/Array/ArrayExtensions';

describe('ArrayPipeline.transform should receive the copy of the mutable wrapper', () => {
    it('when the callback changes the array it receives', () => {
        const source = [1, 2];
        const wrapper = ArrayExtensions.of<number>(source).mutable();

        const result = wrapper.transform((array) => array.concat(3));

        expect(result.get()).toEqual([1, 2, 3]);
        expect(source).toEqual([1, 2]);
    });
});
