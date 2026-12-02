import { describe, expect, it } from 'vitest';
import ArrayExtensions from '@Collection/Array/ArrayExtensions';

describe('ArrayPipeline.mutable should leave the source array unchanged', () => {
    it('when writes run on the mutable wrapper', () => {
        const source = [3, 1];
        const wrapper = ArrayExtensions.of<number>(source).mutable();

        const result = wrapper.push(2).sort().get();

        expect(result).toEqual([1, 2, 3]);
        expect(source).toEqual([3, 1]);
    });
});
