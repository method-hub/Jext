import { describe, expect, it } from 'vitest';
import ArrayExtensions from '@Collection/Array/ArrayExtensions';

describe('ArrayPipeline.mutable should return the same wrapper from every write', () => {
    it('when push and reverse run one after another', () => {
        const wrapper = ArrayExtensions.of<number>([1, 2]).mutable();

        const result = wrapper.push(3).reverse();

        expect(result).toBe(wrapper);
        expect(result.get()).toEqual([3, 2, 1]);
    });
});
