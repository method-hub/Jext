import { describe, expect, it, vi } from 'vitest';
import BooleanExtensions from '@Collection/Boolean/BooleanExtensions';

describe('BooleanExtensions.and should skip the second condition', () => {
    it('when the value is false', () => {
        const sut = BooleanExtensions.of(false);
        const other = vi.fn(() => true);

        const result = sut.and(other);

        expect(result.get()).toEqual(false);
        expect(other).not.toHaveBeenCalled();
    });
});
