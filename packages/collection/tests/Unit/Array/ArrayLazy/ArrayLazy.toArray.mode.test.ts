import { describe, expect, it } from 'vitest';
import ArrayExtensions from '@Collection/Array/ArrayExtensions';

describe('ArrayLazy.toArray should keep the write mode of the chain', () => {
    it('when lazy() was called in mutable mode', () => {
        const lazy = ArrayExtensions.of<number>([1, 2])
            .mutable()
            .lazy()
            .map((n) => n + 1);

        const wrapper = lazy.toArray();

        expect(wrapper.push(4)).toBe(wrapper);
    });
});
