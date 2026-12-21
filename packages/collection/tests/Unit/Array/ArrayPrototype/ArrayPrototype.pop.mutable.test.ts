import { describe, expect, it } from 'vitest';
import ArrayExtensions from '@Collection/Array/ArrayExtensions';

describe('ArrayPrototype.pop should write to the wrapper and return it', () => {
    it('when the wrapper is mutable', () => {
        const source = [1, 2];
        const wrapper = ArrayExtensions.of(source).mutable();

        const result = wrapper.pop();

        expect(result).toBe(wrapper);
        expect(result.get()).toEqual([1]);
        expect(source).toEqual([1, 2]);
    });
});
