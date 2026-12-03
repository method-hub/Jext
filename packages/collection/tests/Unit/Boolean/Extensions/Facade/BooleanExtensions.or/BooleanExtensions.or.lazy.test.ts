import { describe, expect, it, vi } from 'vitest';
import BooleanExtensions from '@Collection/Boolean/BooleanExtensions';

describe('BooleanExtensions.or should skip the second condition', () => {
    it('when the value is true', () => {
        const sut = BooleanExtensions.of(true);
        const other = vi.fn(() => false);

        const result = sut.or(other);

        expect(result.get()).toEqual(true);
        expect(other).not.toHaveBeenCalled();
    });
});
