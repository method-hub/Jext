import { describe, expect, it } from 'vitest';
import ArrayExtensions from '@Collection/Array/ArrayExtensions';

describe('ArrayPipeline.immutable should make writes copy again', () => {
    it('when the chain leaves mutable mode', () => {
        const wrapper = ArrayExtensions.of<number>([1]).mutable().push(2).immutable();

        const result = wrapper.push(3);

        expect(result).not.toBe(wrapper);
        expect(result.get()).toEqual([1, 2, 3]);
        expect(wrapper.get()).toEqual([1, 2]);
    });
});
