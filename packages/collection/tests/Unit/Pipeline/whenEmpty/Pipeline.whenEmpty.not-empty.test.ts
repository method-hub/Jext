import { describe, expect, it, vi } from 'vitest';
import ArrayExtensions from '@Collection/Array/ArrayExtensions';

describe('Pipeline.whenEmpty should not run the step', () => {
    it('when the array has elements', () => {
        const sut = ArrayExtensions.of(['ann']);
        const step = vi.fn((self: ArrayExtensions<string>) => self);

        const result = sut.whenEmpty(step);

        expect(result).toBe(sut);
        expect(step).not.toHaveBeenCalled();
    });
});
