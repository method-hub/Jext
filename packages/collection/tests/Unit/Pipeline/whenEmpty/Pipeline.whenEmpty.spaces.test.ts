import { describe, expect, it, vi } from 'vitest';
import StringExtensions from '@Collection/String/StringExtensions';

describe('Pipeline.whenEmpty should not run the step', () => {
    it('when the string has only spaces', () => {
        const sut = StringExtensions.of('  ');
        const step = vi.fn((self: StringExtensions) => self);

        sut.whenEmpty(step);

        expect(step).not.toHaveBeenCalled();
    });
});
