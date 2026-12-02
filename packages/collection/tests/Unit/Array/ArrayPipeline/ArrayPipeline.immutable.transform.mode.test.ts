import { describe, expect, it } from 'vitest';
import ArrayExtensions from '@Collection/Array/ArrayExtensions';

describe('ArrayPipeline.transform should keep the immutable mode of the chain', () => {
    it('when the callback returns a new array', () => {
        const wrapper = ArrayExtensions.of<number>([1, 2]);

        const result = wrapper.transform((array) => [...array, 3]);

        expect(result.push(4)).not.toBe(result);
        expect(result.get()).toEqual([1, 2, 3]);
    });
});
