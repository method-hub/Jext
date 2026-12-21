import { describe, expect, it } from 'vitest';
import ArrayExtensions from '@Collection/Array/ArrayExtensions';

describe('ArrayPipeline should copy on every write by default', () => {
    it('when mutable() was never called', () => {
        const source = [1];
        const wrapper = ArrayExtensions.of<number>(source);

        const result = wrapper.push(2);

        expect(result).not.toBe(wrapper);
        expect(result.get()).toEqual([1, 2]);
        expect(source).toEqual([1]);
    });
});
