import { describe, expect, it } from 'vitest';
import ArrayExtensions from '@Collection/Array/ArrayExtensions';

describe('ArrayPipeline.up should keep the mutable mode of the chain', () => {
    it('when the results are wrapped', () => {
        const wrapper = ArrayExtensions.of<number>([1, 2]).mutable();

        const result = wrapper.up([(array) => array.length]);

        expect(result.push(3)).toBe(result);
        expect(result.get()).toEqual([2, 3]);
    });
});
