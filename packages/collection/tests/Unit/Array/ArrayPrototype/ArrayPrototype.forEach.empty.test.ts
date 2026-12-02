import { describe, expect, it, vi } from 'vitest';
import ArrayExtensions from '@Collection/Array/ArrayExtensions';

describe('ArrayPrototype.forEach should not call the function', () => {
    it('when the array is empty', () => {
        const callback = vi.fn();
        const wrapper = ArrayExtensions.of<number>([]);

        wrapper.forEach(callback);

        expect(callback).not.toHaveBeenCalled();
    });
});
