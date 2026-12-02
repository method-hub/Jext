import { describe, expect, it, vi } from 'vitest';
import { or } from '@Collection/Boolean/extensions';

describe('or should not read the second operand', () => {
    it('when the first is true', () => {
        const other = vi.fn(() => false);

        const result = or(true, other);

        expect(result).toEqual(true);
        expect(other).not.toHaveBeenCalled();
    });
});
