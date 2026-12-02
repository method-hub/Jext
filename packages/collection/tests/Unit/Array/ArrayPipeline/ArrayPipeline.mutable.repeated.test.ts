import { describe, expect, it } from 'vitest';
import ArrayExtensions from '@Collection/Array/ArrayExtensions';

describe('ArrayPipeline.mutable should return the wrapper itself', () => {
    it('when the wrapper is already mutable', () => {
        const wrapper = ArrayExtensions.of<number>([1, 2]).mutable();

        const result = wrapper.mutable();

        expect(result).toBe(wrapper);
    });
});
