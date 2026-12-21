import { describe, expect, it, vi } from 'vitest';
import StringExtensions from '@Collection/String/StringExtensions';

describe('Pipeline.whenNotEmpty should not run the step', () => {
    it('when the string is empty', () => {
        const sut = StringExtensions.of('');
        const step = vi.fn((self: StringExtensions) => self.capitalize());

        const result = sut.whenNotEmpty(step);

        expect(result).toBe(sut);
        expect(step).not.toHaveBeenCalled();
    });
});
